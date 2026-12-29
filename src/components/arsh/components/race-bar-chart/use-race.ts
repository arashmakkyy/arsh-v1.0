import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { LABEL_GAP, LABEL_W, ROW_H, VALUE_RESERVE, ranksOf, ticksFor, valuesAt } from "./math";
import type { RaceBarChartProps } from "./types";
export interface RowEls {
  row: HTMLDivElement | null;
  bar: HTMLSpanElement | null;
  value: HTMLSpanElement | null;
  label: HTMLSpanElement | null;
}
export interface Layout {
  width: number;
  compact: boolean;
}
type Config = Pick<RaceBarChartProps,
  "items" | "frames" | "bars" | "frame" | "defaultFrame" | "onFrameChange" |
  "playing" | "defaultPlaying" | "onPlayingChange" | "autoPlay" |
  "frameDuration" | "loop" | "formatValue">;
export function useRace(config: Config, layout: React.RefObject<Layout>) {
  const { items, frames } = config;
  const bars = config.bars ?? 8;
  const frameDuration = config.frameDuration ?? 1400;
  const last = Math.max(0, frames.length - 1);
  const reduced = useReducedMotion() ?? false;
  const rootRef = useRef<HTMLElement | null>(null);
  const totalRef = useRef<HTMLSpanElement | null>(null);
  const thumbRef = useRef<HTMLSpanElement | null>(null);
  const progressRef = useRef<HTMLSpanElement | null>(null);
  const rowsRef = useRef(new Map<string, RowEls>());
  const ticksRef = useRef(new Map<number, HTMLDivElement>());
  const start = Math.min(Math.max(config.frame ?? config.defaultFrame ?? 0, 0), last);
  const drawn = useRef(start);
  const target = useRef(start);
  const clockVel = useRef(0);
  const rowY = useRef(new Map<string, number>());
  const rowV = useRef(new Map<string, number>());
  const visible = useRef(false);
  const autoPlayed = useRef(false);
  const raf = useRef(0);
  const lastTs = useRef(0);
  const stepRef = useRef(0);
  const [periodIdx, setPeriodIdx] = useState(start);
  const [playing, setPlayingState] = useState(config.playing ?? config.defaultPlaying ?? false);
  const [atEnd, setAtEnd] = useState(start >= last && last > 0);
  const [ticks, setTicks] = useState<number[]>([]);
  const playingRef = useRef(playing);
  const callbacks = useRef(config);
  callbacks.current = config;
  const setPlaying = useCallback((next: boolean) => {
    if (playingRef.current === next) return;
    playingRef.current = next;
    setPlayingState(next);
    callbacks.current.onPlayingChange?.(next);
  }, []);
  const paint = useCallback(() => {
    const { width, compact } = layout.current;
    if (width <= 0) return;
    const root = rootRef.current;
    const sign = root && getComputedStyle(root).direction === "rtl" ? -1 : 1;
    const values = valuesAt(items, frames, drawn.current);
    const ranks = ranksOf(items, values);
    const max = Math.max(1e-9, ...values.values());
    const labelOffset = compact ? 0 : LABEL_W + LABEL_GAP;
    const plotW = Math.max(width - labelOffset, 1);
    const scale = Math.max(plotW - VALUE_RESERVE, 1) / max;
    let total = 0;
    for (const item of items) {
      const value = values.get(item.id) ?? 0;
      total += value;
      const els = rowsRef.current.get(item.id);
      if (!els?.row) continue;
      const rank = ranks.get(item.id) ?? 0;
      const y = rowY.current.get(item.id) ?? Math.min(rank, bars) * ROW_H;
      els.row.style.transform = `translateY(${y}px)`;
      els.row.style.opacity = rank < bars ? "1" : "0";
      els.row.style.zIndex = String(bars - Math.min(rank, bars));
      const barW = Math.max(value * scale, 0);
      if (els.bar) els.bar.style.width = `${barW}px`;
      if (els.value) {
        const nameW = compact ? (els.label?.offsetWidth ?? 0) + 16 : 0;
        const x = labelOffset + Math.max(barW, nameW) + 8;
        els.value.style.transform = `translateX(${sign * x}px)`;
        const text = (callbacks.current.formatValue ?? ((v: number) => String(Math.round(v))))(value);
        if (els.value.textContent !== text) els.value.textContent = text;
      }
    }
    if (totalRef.current) {
      const fmt = callbacks.current.formatValue;
      totalRef.current.textContent = fmt ? fmt(total) : String(Math.round(total));
    }
    const ratio = last > 0 ? drawn.current / last : 0;
    const track = thumbRef.current?.parentElement;
    if (thumbRef.current && track) {
      thumbRef.current.style.transform = `translateX(${sign * ratio * Math.max(track.clientWidth - 16, 0)}px)`;
    }
    if (progressRef.current) progressRef.current.style.width = `${ratio * 100}%`;
    for (const [tick, el] of ticksRef.current) {
      el.style.transform = `translateX(${sign * (labelOffset + tick * scale)}px)`;
    }
    const nextTicks = ticksFor(max, plotW);
    const step = nextTicks[0] ?? 0;
    if (step !== stepRef.current) {
      stepRef.current = step;
      setTicks(nextTicks);
    }
    const idx = Math.min(Math.max(Math.round(drawn.current), 0), last);
    setPeriodIdx((prev) => {
      if (prev !== idx) callbacks.current.onFrameChange?.(idx);
      return idx;
    });
    setAtEnd(drawn.current >= last - 0.001 && last > 0);
  }, [items, frames, bars, last, layout]);
  const kick = useCallback(() => {
    if (raf.current) return;
    lastTs.current = 0;
    const step = (ts: number) => {
      raf.current = 0;
      const dt = lastTs.current ? Math.min((ts - lastTs.current) / 1000, 0.05) : 0.016;
      lastTs.current = ts;
      let moving = false;
      if (playingRef.current && visible.current && !reduced) {
        if (drawn.current > target.current + 0.001) {
          moving = true; // rewinding on a spring before advancing again
        } else {
          drawn.current = Math.min(drawn.current + (dt * 1000) / frameDuration, last);
          target.current = drawn.current;
          clockVel.current = 0;
          moving = drawn.current < last;
          if (drawn.current >= last) {
            if (callbacks.current.loop) target.current = 0;
            else setPlaying(false);
            moving = true;
          }
        }
      }
      if (Math.abs(target.current - drawn.current) > 0.0005 || Math.abs(clockVel.current) > 0.001) {
        if (reduced) {
          drawn.current = target.current;
          clockVel.current = 0;
        } else {
          const accel = 90 * (target.current - drawn.current) - 19 * clockVel.current;
          clockVel.current += accel * dt;
          drawn.current += clockVel.current * dt;
          if (Math.abs(target.current - drawn.current) <= 0.0005 && Math.abs(clockVel.current) <= 0.01) {
            drawn.current = target.current;
            clockVel.current = 0;
          }
        }
        moving = true;
      }
      const values = valuesAt(items, frames, drawn.current);
      const ranks = ranksOf(items, values);
      for (const item of items) {
        const rank = ranks.get(item.id) ?? 0;
        const goal = Math.min(rank, bars) * ROW_H;
        const y = rowY.current.get(item.id);
        if (y === undefined || reduced) {
          rowY.current.set(item.id, goal);
          rowV.current.set(item.id, 0);
          continue;
        }
        if (Math.abs(goal - y) > 0.05 || Math.abs(rowV.current.get(item.id) ?? 0) > 0.5) {
          const vel = (rowV.current.get(item.id) ?? 0) + (140 * (goal - y) - 22 * (rowV.current.get(item.id) ?? 0)) * dt;
          rowV.current.set(item.id, vel);
          rowY.current.set(item.id, y + vel * dt);
          moving = true;
        } else {
          rowY.current.set(item.id, goal);
          rowV.current.set(item.id, 0);
        }
      }
      paint();
      if (moving || (playingRef.current && visible.current)) {
        raf.current = requestAnimationFrame(step);
      }
    };
    raf.current = requestAnimationFrame(step);
  }, [items, frames, bars, last, frameDuration, reduced, paint, setPlaying]);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  useEffect(() => { paint(); }, [paint, ticks]);
  useEffect(() => { kick(); }, [playing, kick]);
  useEffect(() => {
    if (config.frame === undefined) return;
    target.current = Math.min(Math.max(config.frame, 0), last);
    kick();
  }, [config.frame, last, kick]);
  useEffect(() => {
    if (config.playing === undefined) return;
    playingRef.current = config.playing;
    setPlayingState(config.playing);
    kick();
  }, [config.playing, kick]);
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const io = new IntersectionObserver(
      (entries) => {
        visible.current = entries[0]?.isIntersecting ?? false;
        if (visible.current) {
          if (
            !autoPlayed.current && callbacks.current.autoPlay !== false && !reduced &&
            callbacks.current.playing === undefined && drawn.current < last
          ) {
            autoPlayed.current = true;
            setPlaying(true);
          }
          kick();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(root);
    return () => io.disconnect();
  }, [kick, last, reduced, setPlaying]);
  const seek = useCallback((frameIndex: number, pause = true) => {
    target.current = Math.min(Math.max(frameIndex, 0), last);
    if (pause) setPlaying(false);
    kick();
  }, [last, kick, setPlaying]);
  const scrub = useCallback((ratio: number) => {
    drawn.current = target.current = Math.min(Math.max(ratio, 0), 1) * last;
    clockVel.current = 0;
    setPlaying(false);
    paint();
    kick();
  }, [last, paint, kick, setPlaying]);
  const toggle = useCallback(() => {
    if (playingRef.current) {
      setPlaying(false);
      return;
    }
    if (drawn.current >= last - 1e-6 && last > 0) target.current = 0;
    setPlaying(true);
    kick();
  }, [last, kick, setPlaying]);
  return {
    rootRef, totalRef, thumbRef, progressRef, rowsRef, ticksRef,
    periodIdx, playing, atEnd, ticks, reduced,
    drawn, seek, scrub, toggle, paint, kick,
  };
}
