"use client";

import { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { useReducedMotion } from "motion/react";
import { motionTokens } from "./motion";

export interface BrushChartDatum {
  /** A point in time, as a Date or epoch milliseconds. Points must be in ascending order. */
  date: Date | number;
  value: number;
}

export interface BrushChartAnnotation {
  date: Date | number;
  /** Short label printed beside the marker, such as "v2 launch". */
  label: string;
  /** Longer note for the tooltip and screen readers. */
  description?: string;
}

export type Point = { t: number; value: number };

export type Drag = { mode: "start" | "end" | "pan" | "new"; pointerX: number; from: [number, number]; anchor: number; moved: boolean };

export const DAY = 86_400_000;

export const { spring } = motionTokens;

export const physical = ({ visualDuration, bounce }: { visualDuration: number; bounce: number }, restDelta = .001) => { const root = (2 * Math.PI) / (visualDuration * 1.2); return { type: "spring" as const, stiffness: root * root, damping: 2 * (1 - bounce) * root, restDelta, restSpeed: restDelta * 2 }; };

export const settle = physical(spring.smooth);

export const glide = physical(spring.snappy, .01);

export const follow = { stiffness: glide.stiffness, damping: glide.damping, restDelta: .01 };

// motion: the series drawing in is a chart reveal, so it keeps a longer settle than interface motion.
export const draw = physical({ visualDuration: .9, bounce: 0 });

export const TOP = 28, GAP = 14, GRIP = 14;

export const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

export const grouped = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 });

export const utc = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-US", { timeZone: "UTC", ...options });

export const fullDate = utc({ weekday: "short", month: "short", day: "numeric", year: "numeric" });

export const dayTick = utc({ month: "short", day: "numeric" });

export const monthTick = utc({ month: "short" });

export const yearTick = utc({ year: "numeric" });

export const shortDate = utc({ month: "short", day: "numeric", year: "numeric" });

export const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

export const time = (date: Date | number) => typeof date === "number" ? date : date.getTime();

export const clean = (value: number) => Number(value.toPrecision(12));

/** Clean gridlines from zero: the smallest step of 1, 2, 2.5, or 5 that covers the data in four rows or fewer. */
export function niceTop(high: number) {
  const hi = Math.max(high, 1), magnitude = 10 ** Math.floor(Math.log10(hi / 4));
  for (const factor of [1, 2, 2.5, 5, 10]) { const step = factor * magnitude, top = Math.ceil(hi / step) * step; if (top / step <= 4 + 1e-9) return { top: clean(top), step: clean(step) }; }
  return { top: hi, step: hi / 4 };
}

/** Calendar ticks that fit the width: days, weeks, then months, quarters, and years, each landing on a real boundary. */
export function timeTicks(start: number, end: number, width: number) {
  const room = Math.max(2, Math.floor(width / 76)), span = end - start;
  for (const days of [1, 2, 7, 14]) {
    if (span / (days * DAY) > room) continue;
    const ticks: { t: number; label: string }[] = [];
    let t = Math.ceil(start / DAY) * DAY;
    if (days >= 7) while (new Date(t).getUTCDay() !== 1) t += DAY;
    for (; t <= end; t += days * DAY) ticks.push({ t, label: dayTick.format(t) });
    return ticks;
  }
  for (const months of [1, 2, 3, 6, 12]) {
    if (span / (months * 30.44 * DAY) > room) continue;
    const ticks: { t: number; label: string }[] = [];
    const first = new Date(start);
    let y = first.getUTCFullYear(), m = first.getUTCMonth() + (first.getUTCDate() > 1 || first.getUTCHours() > 0 ? 1 : 0);
    for (;;) {
      y += Math.floor(m / 12); m %= 12;
      const t = Date.UTC(y, m, 1);
      if (t > end) break;
      if (m % months === 0) ticks.push({ t, label: m === 0 ? yearTick.format(t) : monthTick.format(t) });
      m += 1;
    }
    return ticks;
  }
  const ticks: { t: number; label: string }[] = [];
  for (let y = new Date(start).getUTCFullYear() + 1; Date.UTC(y, 0, 1) <= end; y++) ticks.push({ t: Date.UTC(y, 0, 1), label: String(y) });
  return ticks;
}

/** First index at or after t. */
export function lowerBound(points: Point[], t: number) {
  let low = 0, high = points.length;
  while (low < high) { const middle = (low + high) >> 1; if (points[middle]!.t < t) low = middle + 1; else high = middle; }
  return low;
}

/** A line through the points in view. Past two points per pixel, each pixel column keeps only its low and high so spikes survive. */
export function linePath(points: Point[], from: number, to: number, x: (t: number) => number, y: (value: number) => number, width: number) {
  const slice = points.slice(Math.max(0, from), Math.min(points.length, to));
  if (!slice.length) return "";
  const parts: string[] = [];
  if (slice.length <= width * 2) { for (const point of slice) parts.push(`${x(point.t).toFixed(1)},${y(point.value).toFixed(1)}`); }
  else {
    let column = -1, low: Point | null = null, high: Point | null = null;
    const flush = () => { if (!low || !high) return; const pair = low.t < high.t ? [low, high] : [high, low]; for (const point of pair) parts.push(`${x(point.t).toFixed(1)},${y(point.value).toFixed(1)}`); };
    for (const point of slice) {
      const at = Math.floor(x(point.t));
      if (at !== column) { flush(); column = at; low = high = point; continue; }
      if (point.value < low!.value) low = point;
      if (point.value > high!.value) high = point;
    }
    flush();
  }
  return `M${parts.join("L")}`;
}

export const subscribeNothing = () => () => {};

export function useReducedMotionSafe() {
  const hydrated = useSyncExternalStore(subscribeNothing, () => true, () => false);
  return !!useReducedMotion() && hydrated;
}

export function useWidth<T extends HTMLElement>() {
  const node = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const element = node.current;
    if (!element) return;
    setWidth(element.clientWidth);
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => setWidth(element.clientWidth));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [node, width] as const;
}
