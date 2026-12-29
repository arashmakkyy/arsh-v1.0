import type { StreamPoint } from "./types";

export interface Palette {
  accent: string;
  anomaly: string;
  border: string;
  muted: string;
  foreground: string;
  surface: string;
  font: string;
}

export interface View {
  w: number;
  h: number;
  points: StreamPoint[];
  /** Right (newest) edge of the visible window, in point time. */
  end: number;
  windowMs: number;
  domain: [number, number];
  rtl: boolean;
  probeT: number | null;
  reduced: boolean;
  nowLabel: string;
  anomalyLabel: string;
  formatTick: (value: number) => string;
}

export const GUTTER = 45;
export const TOP = 6;
const LABEL_ROW = 23;

export function plotBox(w: number, h: number, rtl: boolean) {
  return {
    x: rtl ? GUTTER : 0,
    y: TOP,
    w: Math.max(10, w - GUTTER),
    h: Math.max(10, h - TOP - LABEL_ROW),
  };
}

export function xFor(view: View, t: number) {
  const box = plotBox(view.w, view.h, view.rtl);
  const frac = (t - (view.end - view.windowMs)) / view.windowMs;
  return view.rtl ? box.x + (1 - frac) * box.w : box.x + frac * box.w;
}

export function yFor(view: View, value: number) {
  const box = plotBox(view.w, view.h, view.rtl);
  const [lo, hi] = view.domain;
  return box.y + ((hi - value) / (hi - lo)) * box.h;
}

/** Interpolated value at time t, clamped to the feed ends. */
export function valueAt(points: StreamPoint[], t: number): number | null {
  if (!points.length) return null;
  let lo = 0;
  let hi = points.length - 1;
  if (t <= points[0]!.t) return points[0]!.value;
  if (t >= points[hi]!.t) return points[hi]!.value;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (points[mid]!.t <= t) lo = mid;
    else hi = mid;
  }
  const a = points[lo]!;
  const b = points[hi]!;
  const f = (t - a.t) / Math.max(1, b.t - a.t);
  return a.value + (b.value - a.value) * f;
}

