import { useReducedMotion } from "motion/react";
import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { peakSoFar } from "./geometry";
import type { ReplayMoment, ReplayPoint, ReplaySpeed } from "./types";

interface ReplayOptions {
  data: ReplayPoint[];
  moments: ReplayMoment[];
  t0: number;
  t1: number;
  duration: number;
  defaultSpeed: ReplaySpeed;
  defaultPosition: "start" | "end";
  autoPlay: boolean;
  formatTime: (minutes: number) => string;
  formatValue: (value: number) => string;
  onMomentReached?: (moment: ReplayMoment) => void;
  rootRef: RefObject<HTMLElement | null>;
}

export function useReplay(options: ReplayOptions) {
  const { data, moments, t0, t1, duration, autoPlay, formatTime, formatValue } = options;
  const onMomentReached = options.onMomentReached;
  const rootRef = options.rootRef;
  const reduced = useReducedMotion();
  const [position, setPosition] = useState(options.defaultPosition === "end" ? t1 : t0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<ReplaySpeed>(options.defaultSpeed);
  const [announce, setAnnounce] = useState("");
  const positionRef = useRef(position);
  const glideRef = useRef(0);
  const autoPlayed = useRef(false);
  const step = Math.min(
    ...data.slice(1).map((p, i) => p.time - data[i]!.time).filter((g) => g > 0),
    5,
  );

const setPos = useCallback((time: number) => {
  positionRef.current = time;
  setPosition(time);
}, []);

const glideTo = useCallback(
  (target: number, done?: () => void) => {
    cancelAnimationFrame(glideRef.current);
    if (reduced) {
      setPos(target);
      done?.();
      return;
    }
    const from = positionRef.current;
    const start = performance.now();
    const tick = (now: number) => {
      const f = Math.min(1, (now - start) / 550);
      const eased = 1 - (1 - f) ** 3;
      setPos(from + (target - from) * eased);
      if (f < 1) glideRef.current = requestAnimationFrame(tick);
      else done?.();
    };
    glideRef.current = requestAnimationFrame(tick);
  },
  [reduced, setPos],
);

useEffect(() => () => cancelAnimationFrame(glideRef.current), []);

useEffect(() => {
  if (!playing) return;
  let raf = 0;
  let last = performance.now();
  const tick = (now: number) => {
    const dt = (now - last) / 1000;
    last = now;
    const prev = positionRef.current;
    const next = Math.min(t1, prev + (dt / duration) * (t1 - t0) * speed);
    for (const m of moments) {
      if (m.time > prev && m.time <= next) {
        onMomentReached?.(m);
        setAnnounce(`${formatTime(m.time)}. ${m.title}.`);
      }
    }
    setPos(next);
    if (next >= t1) {
      setPlaying(false);
      const peak = peakSoFar(data, t1);
      setAnnounce(
        `Replay finished. Peak ${formatValue(peak.value)} at ${formatTime(peak.time)}.`,
      );
      return;
    }
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(raf);
}, [playing, speed, duration, t0, t1, data, moments, formatTime, formatValue, onMomentReached, setPos]);

useEffect(() => {
  if (!autoPlay || reduced || autoPlayed.current) return;
  const el = rootRef.current;
  if (!el) return;
  const io = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting) && !autoPlayed.current) {
        autoPlayed.current = true;
        setPos(t0);
        setPlaying(true);
        io.disconnect();
      }
    },
    { threshold: 0.4 },
  );
  io.observe(el);
  return () => io.disconnect();
}, [autoPlay, reduced, t0, setPos]);

const toggle = useCallback(() => {
  if (playing) {
    setPlaying(false);
    setAnnounce(`Paused at ${formatTime(positionRef.current)}.`);
    return;
  }
  cancelAnimationFrame(glideRef.current);
  if (positionRef.current >= t1) {
    glideTo(t0, () => setPlaying(true));
  } else {
    setPlaying(true);
  }
}, [playing, t0, t1, glideTo, formatTime]);

const jump = useCallback(
  (moment: ReplayMoment) => {
    const wasPlaying = playing;
    setPlaying(false);
    glideTo(moment.time, () => {
      setAnnounce(`${formatTime(moment.time)}. ${moment.title}.`);
      if (wasPlaying) setPlaying(true);
    });
  },
  [playing, glideTo, formatTime],
);

const sliderKey = useCallback(
  (key: string, shift: boolean): boolean => {
    const amount = shift ? 60 : step;
    const rtl = rootRef.current && getComputedStyle(rootRef.current).direction === "rtl";
    const pos = positionRef.current;
    switch (key) {
      case "ArrowRight":
        setPos(rtl ? Math.max(t0, pos - amount) : Math.min(t1, pos + amount));
        return true;
      case "ArrowLeft":
        setPos(rtl ? Math.min(t1, pos + amount) : Math.max(t0, pos - amount));
        return true;
      case "PageUp":
        setPos(Math.min(t1, pos + 60));
        return true;
      case "PageDown":
        setPos(Math.max(t0, pos - 60));
        return true;
      case "Home":
        setPos(t0);
        return true;
      case "End":
        setPos(t1);
        return true;
      case " ":
      case "Enter":
      case "k":
      case "K":
        toggle();
        return true;
      default:
        return false;
    }
  },
  [step, t0, t1, setPos, toggle],
);


  const scrub = useCallback(
    (time: number) => {
      cancelAnimationFrame(glideRef.current);
      setPos(time);
    },
    [setPos],
  );

  return { position, playing, speed, announce, setSpeed, toggle, jump, sliderKey, scrub };
}
