import { useCallback, useEffect, useRef, useState } from "react";
import { computeOutcome, formatDuration, resultCaption, runningCaption } from "./engine";
import type { PromptCacheResult, StoryOptions } from "./types";
export type StoryPhase = "idle" | "running" | "hold" | "done" | "draining" | "expired";
const RUN_MS = 1750; // one request: sweep, flight, land
export const LAND_AT = 1180 / RUN_MS;
export const FLIGHT_FROM = 0.42;
export function useStory(options: StoryOptions) {
  const { segments, requests, ttl, reduced } = options;
  const prefixTokens = segments.reduce((sum, segment) => sum + segment.tokens, 0);
  const times = requests.map((_, i) => requests.slice(1, i + 1).reduce((sum, r) => sum + (r.gap ?? 0), 0));
  const idleCaption = `Requests share a ${prefixTokens >= 1000 ? `${(prefixTokens / 1000).toFixed(1).replace(/\.0$/, "")}K` : prefixTokens} token prefix. Only the message changes.`;
  const finishedRound = useCallback((): PromptCacheResult[] => {
    let alive = false;
    return requests.map((request, index) => {
      const result = computeOutcome({
        index, time: times[index] ?? 0, segments, request, model: options.model,
        cacheAlive: alive && (request.gap ?? 0) <= ttl, changedSegmentId: null,
        firstToken: options.firstToken,
      });
      alive = true;
      return result;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [phase, setPhase] = useState<StoryPhase>(reduced ? "done" : "idle");
  const [results, setResults] = useState<PromptCacheResult[]>(() => (reduced ? finishedRound() : []));
  const [pending, setPending] = useState<PromptCacheResult | null>(null);
  const [progress, setProgress] = useState(0);
  const [cacheAlive, setCacheAlive] = useState(reduced);
  const [cachedCount, setCachedCount] = useState(reduced ? segments.length : 0);
  const [armed, setArmed] = useState(false);
  const [playing, setPlaying] = useState(options.autoPlay && !reduced);
  const [stepping, setStepping] = useState(false);
  const [caption, setCaption] = useState(() => (reduced ? resultCaption(finishedRound()[requests.length - 1]!, segments, ttl) : idleCaption));
  const [announce, setAnnounce] = useState("");
  const stateRef = useRef({ phase, results, pending, cacheAlive, armed, playing });
  stateRef.current = { phase, results, pending, cacheAlive, armed, playing };
  const elapsedRef = useRef(0);
  const steppingRef = useRef(false);
  const remainingRef = useRef(reduced ? ttl : 0);
  const ringRef = useRef<SVGCircleElement>(null);
  const countdownRef = useRef<HTMLSpanElement>(null);
  const optionsRef = useRef(options);
  optionsRef.current = options;
  const paintRing = useCallback(() => {
    const fraction = Math.max(0, Math.min(1, remainingRef.current / ttl));
    if (ringRef.current) {
      const circumference = 2 * Math.PI * 15;
      ringRef.current.style.strokeDasharray = `${circumference}`;
      ringRef.current.style.strokeDashoffset = `${circumference * (1 - fraction)}`;
    }
    if (countdownRef.current) {
      const whole = Math.max(0, Math.ceil(remainingRef.current));
      countdownRef.current.textContent = `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
    }
  }, [ttl]);
  useEffect(paintRing);
  const land = useCallback(
    (result: PromptCacheResult, announceResult: boolean) => {
      setResults((previous) => {
        const next = [...previous];
        next[result.index] = result;
        return next;
      });
      setPending(null);
      setProgress(1);
      setCacheAlive(true);
      setCachedCount(segments.length);
      remainingRef.current = ttl;
      const text = resultCaption(result, segments, ttl);
      setCaption(text);
      if (announceResult) setAnnounce(`${text} Simulated.`);
      optionsRef.current.onRequest?.(result);
      elapsedRef.current = 0;
      setPhase(result.index >= requests.length - 1 ? "done" : "hold");
      if (steppingRef.current) {
        steppingRef.current = false;
        setStepping(false);
      }
    },
    [segments, requests.length, ttl],
  );
  const landRef = useRef(land);
  landRef.current = land;

  const startRequest = useCallback(
    (index: number, alive: boolean, stepped: boolean) => {
      const opts = optionsRef.current;
      const request = requests[index]!;
      const usable = alive && (index === 0 || (request.gap ?? 0) <= ttl);
      const result = computeOutcome({
        index, time: times[index] ?? 0, segments, request, model: opts.model,
        cacheAlive: usable,
        changedSegmentId: stateRef.current.armed ? opts.changeSegment : null,
        firstToken: opts.firstToken,
      });
      setArmed(false);
      setPending(result);
      setProgress(0);
      elapsedRef.current = 0;
      setPhase("running");
      if (result.kind === "partial") setCachedCount(Math.max(0, segments.findIndex((s) => s.id === result.breakAt)));
      else if (!usable) {
        setCacheAlive(false);
        setCachedCount(0);
        remainingRef.current = 0;
      }
      setCaption(runningCaption(result, segments, prefixTokens));
      if (stepped) {
        steppingRef.current = true;
        setStepping(true);
      }
      if (opts.speed === 0) landRef.current(result, stepped);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [segments, requests, ttl, prefixTokens],
  );
  const resetRound = useCallback(
    (keepCache: boolean) => {
      setResults([]);
      setPending(null);
      setProgress(0);
      if (!keepCache) {
        setCacheAlive(false);
        setCachedCount(0);
        remainingRef.current = 0;
      }
      elapsedRef.current = 0;
      setPhase("idle");
      setCaption(idleCaption);
    },
    [idleCaption],
  );
  useEffect(() => {
    if (!playing && !stepping) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(100, now - last) * optionsRef.current.speed;
      last = now;
      if (document.hidden || dt <= 0) return;
      const current = stateRef.current;
      elapsedRef.current += dt;
      const elapsed = elapsedRef.current;
      if (current.cacheAlive && current.phase !== "draining" && !steppingRef.current) {
        remainingRef.current = Math.max(0, remainingRef.current - dt * 0.006);
        paintRing();
      }
      switch (current.phase) {
        case "idle":
          if (elapsed > (reduced ? 60 : 750)) startRequest(0, current.cacheAlive, false);
          break;
        case "running": {
          const duration = reduced ? 90 : RUN_MS;
          setProgress(Math.min(1, elapsed / duration));
          if (elapsed >= duration * LAND_AT && current.pending) land(current.pending, steppingRef.current);
          break;
        }
        case "hold":
          if (elapsed > (reduced ? 60 : 340)) startRequest(current.results.length, current.cacheAlive, false);
          break;
        case "done":
          if (elapsed > (reduced ? 200 : 700)) {
            elapsedRef.current = 0;
            setPhase("draining");
            setCaption(`No new requests. The cache expires ${formatDuration(ttl)} after its last use.`);
          }
          break;
        case "draining": {
          const duration = reduced ? 500 : 3600;
          remainingRef.current = Math.max(0, ttl * (1 - elapsed / duration));
          paintRing();
          if (elapsed >= duration) {
            elapsedRef.current = 0;
            setPhase("expired");
            setCacheAlive(false);
            setCachedCount(0);
            setCaption("The cache expired. The next request writes it again.");
            optionsRef.current.onExpire?.();
          }
          break;
        }
        case "expired":
          if (elapsed > (reduced ? 200 : 1100)) {
            if (optionsRef.current.loop) resetRound(false);
            else setPlaying(false);
          }
          break;
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, stepping, phase, reduced, startRequest, land, resetRound, paintRing, ttl]);
  const togglePlay = useCallback(() => {
    const current = stateRef.current;
    if (current.playing) {
      setPlaying(false);
      steppingRef.current = false;
      setStepping(false);
      setAnnounce("Paused.");
      return;
    }
    if (current.phase === "expired") resetRound(false);
    if (current.phase === "done") elapsedRef.current = 10_000;
    setPlaying(true);
    setAnnounce("Playing.");
  }, [resetRound]);
  const step = useCallback(() => {
    const current = stateRef.current;
    setPlaying(false);
    if (current.phase === "running" && current.pending) return land(current.pending, true);
    if (current.results.length >= requests.length || current.phase === "expired" || current.phase === "draining") {
      const keepCache = current.cacheAlive && current.phase === "done";
      setResults([]);
      if (!keepCache) {
        setCacheAlive(false);
        setCachedCount(0);
        remainingRef.current = 0;
      }
      requestAnimationFrame(() => startRequest(0, keepCache, true));
      return;
    }
    startRequest(current.results.length, current.cacheAlive, true);
  }, [land, requests.length, startRequest]);
  const reset = useCallback(() => {
    steppingRef.current = false;
    setStepping(false);
    setArmed(false);
    resetRound(false);
    setPlaying(optionsRef.current.autoPlay && !reduced);
    setAnnounce("Reset.");
  }, [resetRound, reduced]);
  const toggleArmed = useCallback(() => {
    const segment = segments.find((item) => item.id === optionsRef.current.changeSegment);
    setArmed((previous) => {
      const next = !previous;
      const text = next
        ? `Edited the ${segment?.label.toLowerCase() ?? "segment"}. The next request matches the cache only up to it.`
        : idleCaption;
      setCaption(text);
      setAnnounce(text);
      return next;
    });
  }, [segments, idleCaption]);
  return { phase, results, pending, progress, cacheAlive, cachedCount, armed, playing, caption, announce, ringRef, countdownRef, togglePlay, step, reset, toggleArmed };
}
