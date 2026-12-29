"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { formatTime, loadSpeech, wordAtTime, type LoadedSpeech } from "./engine";
import type {
  SpeechPlaybackEvent, SpeechPlayerProps, SpeechSpeed, SpeechStatus, SpeechTiming, SpeechVoice,
} from "./types";
type Cached = LoadedSpeech;
export interface SpeechConfig extends SpeechPlayerProps {
  resolvedText: string; resolvedVoices: SpeechVoice[]; isSample: boolean;
}
export function useSpeech(cfg: SpeechConfig) {
  const reduced = useReducedMotion(); const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<SpeechStatus>("idle"); const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0); const [timings, setTimings] = useState<SpeechTiming[]>([]);
  const [error, setError] = useState(""); const [announcement, setAnnouncement] = useState("");
  const [preparingLabel, setPreparingLabel] = useState("");
  const [voiceId, setVoiceId] = useState( cfg.voice ?? cfg.defaultVoice ?? cfg.resolvedVoices[0]?.id ?? "",
  );
  const [speedState, setSpeedState] = useState<SpeechSpeed>(cfg.speed ?? cfg.defaultSpeed ?? 1);
  const voice: SpeechVoice = cfg.resolvedVoices.find((v) => v.id === (cfg.voice ?? voiceId)) ?? cfg.resolvedVoices[0] ?? { id: "ava", name: "Ava" };
  const speed = cfg.speed ?? speedState; const simulated = cfg.simulated ?? !cfg.synthesize;
  const cfgRef = useRef(cfg);
  cfgRef.current = cfg;
  const stateRef = useRef({ status, voice, speed, duration, timings, open });
  stateRef.current = { status, voice, speed, duration, timings, open };
  const posRef = useRef(0); const wordRef = useRef(-1);
  const secondRef = useRef(-1); const cacheRef = useRef(new Map<string, Cached>());
  const abortRef = useRef<AbortController | null>(null); const audioRef = useRef<HTMLAudioElement | null>(null);
  const rafRef = useRef(0); const interactedRef = useRef(false);
  const autoplayedRef = useRef(false);
  const progressRef = useRef<{ fill: HTMLElement | null; thumb: HTMLElement | null }>({ fill: null, thumb: null });
  const paintProgress = useCallback((pos: number, dur: number) => {
    const pct = dur > 0 ? Math.min(100, Math.max(0, (pos / dur) * 100)) : 0;
    const { fill, thumb } = progressRef.current;
    if (fill) fill.style.width = `${pct}%`;
    if (thumb) thumb.style.insetInlineStart = `${pct}%`; }, []);
  const event = useCallback((pos: number): SpeechPlaybackEvent => {
    const s = stateRef.current;
    return { time: Math.round(pos), duration: s.duration,
      wordIndex: Math.max(0, wordAtTime(s.timings, pos)), voice: s.voice, speed: s.speed }; }, []);
  const syncPosition = useCallback( (pos: number, force = false) => {
      posRef.current = pos;
      paintProgress(pos, stateRef.current.duration);
      const word = wordAtTime(stateRef.current.timings, pos); const second = Math.floor(pos / 1000);
      if (force || word !== wordRef.current || second !== secondRef.current) {
        if (word !== wordRef.current && word >= 0 && stateRef.current.status === "playing") {
          const words = cfgRef.current.resolvedText.split(/\s+/).filter(Boolean);
          cfgRef.current.onWordChange?.({ ...event(pos), word: words[word] ?? "" });
        }
        wordRef.current = word;
        secondRef.current = second;
        setPosition(pos);
      }
    }, [event, paintProgress], );
  const stopClock = useCallback(() => cancelAnimationFrame(rafRef.current), []);
  const finish = useCallback(() => {
    const s = stateRef.current;
    stopClock();
    audioRef.current?.pause();
    syncPosition(s.duration, true);
    setStatus("finished");
    setAnnouncement("Finished reading.");
    cfgRef.current.onEnd?.(event(s.duration));
    const c = cfgRef.current;
    if (c.isSample && !interactedRef.current && !reduced && c.resolvedVoices.length > 1) {
      const idx = c.resolvedVoices.findIndex((v) => v.id === s.voice.id);
      const next = c.resolvedVoices[(idx + 1) % Math.min(2, c.resolvedVoices.length)] ?? s.voice;
      window.setTimeout(() => {
        if (!interactedRef.current) void loadAndPlay(next, 0, true, true);
      }, 900);
    }
  }, [event, reduced, stopClock, syncPosition]);
  const startClock = useCallback(() => {
    stopClock();
    let last = performance.now();
    const tick = (now: number) => {
      const s = stateRef.current;
      if (s.status !== "playing") return;
      const audio = audioRef.current;
      let pos: number;
      if (audio && audio.src) pos = audio.currentTime * 1000;
      else pos = posRef.current + (now - last) * s.speed;
      last = now;
      if (pos >= s.duration && s.duration > 0) {
        finish();
        return;
      }
      syncPosition(pos);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }, [finish, stopClock, syncPosition]);
  useEffect(() => {
    if (status === "playing") startClock();
    else stopClock();
  }, [status, startClock, stopClock]);
  const playFrom = useCallback( (pos: number) => {
      const s = stateRef.current;
      syncPosition(pos, true);
      const audio = audioRef.current;
      if (audio && audio.src) {
        audio.playbackRate = s.speed;
        if (Math.abs(audio.currentTime * 1000 - pos) > 120) audio.currentTime = pos / 1000;
        void audio.play().catch(() => {
          setStatus("paused");
          setAnnouncement(`Paused at ${formatTime(pos)}.`);
        });
      }
      setStatus("playing");
      setAnnouncement(
        `Reading aloud with ${s.voice.name} at ${s.speed}×.${simulated ? " Simulated, no audio plays." : ""}`,
      );
      cfgRef.current.onPlay?.(event(pos));
    }, [event, simulated, syncPosition], );
  const loadAndPlay = useCallback(
    async (target: SpeechVoice, resumeAt: number, autoplay: boolean, switching = false) => {
      const c = cfgRef.current;
      setOpen(true);
      setError("");
      const key = `${target.id}\n${c.resolvedText}`; const cached = cacheRef.current.get(key);
      const apply = (data: Cached) => {
        setTimings(data.timings);
        setDuration(data.duration);
        stateRef.current = { ...stateRef.current, timings: data.timings, duration: data.duration, voice: target };
        if (data.src) {
          if (!audioRef.current) audioRef.current = new Audio();
          if (audioRef.current.src !== data.src) audioRef.current.src = data.src;
        } else if (audioRef.current) {
          audioRef.current.pause();
          audioRef.current.removeAttribute("src");
        }
        paintProgress(resumeAt, data.duration);
        if (autoplay) playFrom(resumeAt);
        else {
          setStatus(resumeAt >= data.duration && data.duration > 0 ? "finished" : "paused");
          syncPosition(resumeAt, true);
        }
      };
      if (cached) {
        apply(cached);
        return;
      }
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setStatus("preparing");
      setPreparingLabel( switching ? `Switching to ${target.name}` : `Preparing ${target.name}'s voice`,
      );
      setAnnouncement( switching ? `Switching to ${target.name}.` : `Preparing ${target.name}'s voice.`,
      );
      try {
        const data = await loadSpeech(c.resolvedText, target, controller.signal, c.synthesize);
        if (controller.signal.aborted) return;
        cacheRef.current.set(key, data);
        apply(data);
      } catch (err) {
        if (controller.signal.aborted) return;
        const message = err instanceof Error ? err.message : "Something went wrong.";
        setError(message);
        setStatus("failed");
        setAnnouncement(`Couldn't generate audio. ${message}`);
      }
    }, [paintProgress, playFrom, syncPosition], );
  const markInteracted = useCallback(() => {
    interactedRef.current = true; }, []);
  const readAloud = useCallback(() => {
    markInteracted();
    void loadAndPlay(stateRef.current.voice, 0, true);
  }, [loadAndPlay, markInteracted]);
  const autoplay = useCallback(() => {
    if (autoplayedRef.current || interactedRef.current) return;
    autoplayedRef.current = true;
    void loadAndPlay(stateRef.current.voice, 0, true);
  }, [loadAndPlay]);
  const togglePlay = useCallback(() => {
    markInteracted();
    const s = stateRef.current;
    if (s.status === "preparing") return;
    if (s.status === "playing") {
      audioRef.current?.pause();
      setStatus("paused");
      setAnnouncement(`Paused at ${formatTime(posRef.current)}.`);
      cfgRef.current.onPause?.(event(posRef.current));
    } else if (s.status === "finished") {
      void loadAndPlay(s.voice, 0, true);
    } else if (s.status === "failed" || !s.timings.length) {
      void loadAndPlay(s.voice, posRef.current, true);
    } else playFrom(posRef.current);
  }, [event, loadAndPlay, markInteracted, playFrom]);
  const stop = useCallback(() => {
    markInteracted();
    abortRef.current?.abort();
    audioRef.current?.pause();
    stopClock();
    setOpen(false);
    setStatus("idle");
    setError("");
    syncPosition(0, true);
    setAnnouncement("Stopped reading.");
    cfgRef.current.onClose?.();
  }, [markInteracted, stopClock, syncPosition]);
  const seekTo = useCallback( (ms: number, fire = true) => {
      markInteracted();
      const s = stateRef.current; const clamped = Math.min(Math.max(0, ms), s.duration || ms);
      syncPosition(clamped, true);
      const audio = audioRef.current;
      if (audio && audio.src) audio.currentTime = clamped / 1000;
      if (s.status === "finished" && clamped < s.duration) setStatus("paused");
      if (fire) cfgRef.current.onSeek?.(event(clamped));
    }, [event, markInteracted, syncPosition], );
  const cycleSpeed = useCallback(() => {
    markInteracted();
    const order: SpeechSpeed[] = [1, 1.5, 2];
    const next: SpeechSpeed = order[(order.indexOf(stateRef.current.speed) + 1) % order.length] ?? 1;
    if (!cfgRef.current.speed) setSpeedState(next);
    if (audioRef.current) audioRef.current.playbackRate = next;
    setAnnouncement(`Speed ${next}×.`);
    cfgRef.current.onSpeedChange?.(next);
  }, [markInteracted]);
  const pickVoice = useCallback( (target: SpeechVoice) => {
      markInteracted();
      if (!cfgRef.current.voice) setVoiceId(target.id);
      cfgRef.current.onVoiceChange?.(target);
      const s = stateRef.current;
      if (s.open && target.id !== s.voice.id) {
        const wasPlaying = s.status === "playing" || s.status === "preparing";
        stateRef.current = { ...s, voice: target };
        void loadAndPlay(target, posRef.current, wasPlaying, true);
      }
    }, [loadAndPlay, markInteracted], );
  const clickWord = useCallback( (index: number) => {
      const s = stateRef.current;
      if (!s.open || !s.timings[index]) return;
      seekTo(s.timings[index].start);
      if (s.status === "paused" || s.status === "finished") playFrom(s.timings[index].start);
    }, [playFrom, seekTo], );
  useEffect( () => () => {
      abortRef.current?.abort();
      cancelAnimationFrame(rafRef.current);
      audioRef.current?.pause();
    }, [], );
  return {
    open, status, position, duration, timings, error, announcement, preparingLabel,
    voice, speed, simulated, reduced, progressRef, posRef,
    readAloud, autoplay, togglePlay, stop, seekTo, cycleSpeed, pickVoice, clickWord,
    markInteracted, setAnnouncement, wordIndex: wordAtTime(timings, position),
  };
}
