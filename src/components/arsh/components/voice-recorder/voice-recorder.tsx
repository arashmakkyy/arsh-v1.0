"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { formatTime, simulatedLevel } from "./engine";
import { Bubble } from "./parts";
import { Composer, type Phase } from "./composer";
import { usePlayback } from "./use-playback";
import { DEFAULT_LABELS, type VoiceMessage, type VoiceRecorderProps } from "./types";


export function VoiceRecorder({
  defaultMessages = [],
  onSend,
  onCancel,
  maxDuration = 60,
  sentMeta = "Just now",
  label = "Voice messages",
  labels: labelOverrides,
  className = "",
}: VoiceRecorderProps) {
  const labels = useMemo(() => ({ ...DEFAULT_LABELS, ...labelOverrides }), [labelOverrides]);
  const reduced = useReducedMotion();
  const [messages, setMessages] = useState<VoiceMessage[]>(defaultMessages);
  const [phase, setPhase] = useState<Phase>("idle");
  const [elapsed, setElapsed] = useState(0);
  const [take, setTake] = useState<{ duration: number; peaks: number[] } | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const {
    playingId,
    setPlayingId,
    playhead,
    setPlayhead,
    previewPlaying,
    setPreviewPlaying,
    previewHead,
    setPreviewHead,
  } = usePlayback(messages, take);

  const levelsRef = useRef<number[]>([]);
  const startedRef = useRef(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const threadRef = useRef<HTMLOListElement>(null);
  const micRef = useRef<HTMLButtonElement>(null);
  const stopRef = useRef<HTMLButtonElement>(null);
  const sendRef = useRef<HTMLButtonElement>(null);
  const interactedRef = useRef(false);
  const counterRef = useRef(0);

  const stopPlayback = useCallback(() => {
    setPlayingId(null);
    setPreviewPlaying(false);
  }, [setPlayingId, setPreviewPlaying]);

  const finishRecording = useCallback(() => {
    const seconds = Math.max(1, Math.round((performance.now() - startedRef.current) / 1000));
    const levels = levelsRef.current;
    const count = Math.max(18, Math.min(56, Math.round(seconds * 10)));
    const peaks = Array.from({ length: count }, (_, i) => {
      const slice = levels.slice(
        Math.floor((i / count) * levels.length),
        Math.max(1, Math.floor(((i + 1) / count) * levels.length)),
      );
      return Math.round(Math.max(0.08, ...slice, 0.08) * 100) / 100;
    });
    setTake({ duration: seconds, peaks });
    setPreviewHead(0);
    setPhase("review");
    setAnnouncement(labels.recorded(formatTime(seconds)));
  }, [labels, setPreviewHead]);

  useEffect(() => {
    if (phase !== "recording") return;
    startedRef.current = performance.now();
    levelsRef.current = [];
    let raf = 0;
    let lastSample = 0;
    const tick = (now: number) => {
      const seconds = (now - startedRef.current) / 1000;
      setElapsed(seconds);
      if (now - lastSample > 90) {
        lastSample = now;
        levelsRef.current.push(simulatedLevel(seconds));
      }
      const canvas = canvasRef.current;
      if (canvas) {
        const dpr = window.devicePixelRatio || 1;
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        if (canvas.width !== w * dpr) {
          canvas.width = w * dpr;
          canvas.height = h * dpr;
        }
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, w, h);
          ctx.fillStyle = getComputedStyle(canvas).color;
          const rtl = getComputedStyle(canvas).direction === "rtl";
          const visible = Math.floor(w / 5);
          const levels = levelsRef.current.slice(-visible);
          levels.forEach((level, i) => {
            const x = rtl ? w - 3 - i * 5 : i * 5;
            const barH = Math.max(3, level * h);
            ctx.beginPath();
            ctx.roundRect(x, (h - barH) / 2, 3, barH, 1.5);
            ctx.fill();
          });
        }
      }
      if (seconds >= maxDuration) {
        finishRecording();
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase, maxDuration, finishRecording]);

  useEffect(() => {
    if (!interactedRef.current) return;
    if (phase === "recording") stopRef.current?.focus();
    else if (phase === "review") sendRef.current?.focus();
    else micRef.current?.focus();
  }, [phase]);

  useEffect(() => {
    const thread = threadRef.current;
    if (thread) thread.scrollTo({ top: thread.scrollHeight, behavior: reduced ? "auto" : "smooth" });
  }, [messages, reduced]);

  const discard = () => {
    stopPlayback();
    setTake(null);
    setElapsed(0);
    setPhase("idle");
    setAnnouncement(labels.discarded);
    onCancel?.();
  };

  const send = () => {
    if (!take) return;
    counterRef.current += 1;
    const message: VoiceMessage = {
      id: `voice-${Date.now()}-${counterRef.current}`,
      duration: take.duration,
      peaks: take.peaks,
      meta: sentMeta,
    };
    stopPlayback();
    setMessages((prev) => [...prev, message]);
    setTake(null);
    setElapsed(0);
    setPhase("idle");
    setAnnouncement(labels.sent);
    onSend?.(message);
  };

  const toggleMessage = (message: VoiceMessage) => {
    interactedRef.current = true;
    setPreviewPlaying(false);
    setPlayingId((current) => (current === message.id ? null : message.id));
  };


  return (
    <section
      aria-label={label}
      className={`flex flex-col gap-3 text-foreground ${className}`}
      onKeyDown={(event) => {
        if (event.key === "Escape" && phase !== "idle") discard();
      }}
    >
      <ol
        ref={threadRef}
        aria-label={labels.messages}
        className="flex h-[238px] flex-col gap-3 overflow-y-auto px-0.5 pt-1 pb-[14px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <AnimatePresence initial={false}>
          {messages.map((message) => (
            <motion.div
              key={message.id}
              layout={!reduced}
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={pickTransition(reduced, motionTokens.spring.smooth)}
              className="contents"
            >
              <Bubble
                message={message}
                playing={playingId === message.id}
                progress={(playhead[message.id] ?? 0) / message.duration}
                labels={labels}
                onToggle={() => toggleMessage(message)}
                onScrub={(ratio) => {
                  interactedRef.current = true;
                  setPlayhead((heads) => ({ ...heads, [message.id]: ratio * message.duration }));
                }}
              />
            </motion.div>
          ))}
        </AnimatePresence>
      </ol>

      <Composer
        phase={phase}
        elapsed={elapsed}
        take={take}
        previewPlaying={previewPlaying}
        previewHead={previewHead}
        labels={labels}
        canvasRef={canvasRef}
        micRef={micRef}
        stopRef={stopRef}
        sendRef={sendRef}
        onRecord={() => {
          interactedRef.current = true;
          stopPlayback();
          setElapsed(0);
          setPhase("recording");
          setAnnouncement(labels.recording);
        }}
        onDiscard={discard}
        onStop={finishRecording}
        onSend={send}
        onTogglePreview={() => {
          interactedRef.current = true;
          setPlayingId(null);
          setPreviewPlaying((v) => !v);
        }}
        onScrubPreview={(ratio) => take && setPreviewHead(ratio * take.duration)}
      />

      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </section>
  );
}
