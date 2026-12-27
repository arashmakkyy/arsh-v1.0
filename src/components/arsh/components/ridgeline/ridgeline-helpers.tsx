"use client";

import { useSyncExternalStore } from "react";
import { useReducedMotion } from "motion/react";
import { motionTokens } from "./motion";

export interface RidgelineSeries {
  /** Stable identity. A ridge that survives a data change morphs into its new shape. */
  id: string;
  label: string;
  /** Raw observations. The ridge is a smoothed density of these values. */
  values: number[];
}

export type Stats = { q1: number; median: number; q3: number; min: number; max: number; n: number; sorted: number[] };

export type Shape = { xs: number[]; ys: number[]; row: number; q1: number; median: number; q3: number };

export const { spring } = motionTokens;

export const physical = ({ visualDuration, bounce }: { visualDuration: number; bounce: number }, restDelta = .0005) => { const root = (2 * Math.PI) / (visualDuration * 1.2); return { type: "spring" as const, stiffness: root * root, damping: 2 * (1 - bounce) * root, restDelta, restSpeed: restDelta * 2 }; };

export const morph = physical(spring.morph);

// motion: chart draw-in on first view; the ridges roll in slower than interface motion on purpose.
export const reveal = physical({ visualDuration: 1, bounce: 0 });

export const glide = physical(spring.snappy, .01);

export const follow = { stiffness: glide.stiffness, damping: glide.damping, restDelta: .01 };

export const SAMPLES = 96, AXIS = 28, TIP = 14, LIFT = 6;

export const grouped = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 });

export const percent = new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 0 });

export const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export function quantile(sorted: number[], q: number) {
  if (!sorted.length) return 0;
  const at = (sorted.length - 1) * q, low = Math.floor(at), high = Math.ceil(at);
  return sorted[low]! + (sorted[high]! - sorted[low]!) * (at - low);
}

export function statsOf(values: number[]): Stats {
  const sorted = values.filter(Number.isFinite).sort((a, b) => a - b);
  return { sorted, n: sorted.length, min: sorted[0] ?? 0, max: sorted[sorted.length - 1] ?? 0, q1: quantile(sorted, .25), median: quantile(sorted, .5), q3: quantile(sorted, .75) };
}

export function silverman(stats: Stats) {
  if (stats.n < 2) return 1;
  const mean = stats.sorted.reduce((sum, value) => sum + value, 0) / stats.n;
  const sd = Math.sqrt(stats.sorted.reduce((sum, value) => sum + (value - mean) ** 2, 0) / (stats.n - 1));
  const spread = Math.min(sd, (stats.q3 - stats.q1) / 1.34 || sd);
  return Math.max(1e-6, .9 * (spread || 1) * Math.pow(stats.n, -.2));
}

export function niceStep(span: number, count: number) {
  const raw = span / Math.max(1, count) || 1, power = Math.pow(10, Math.floor(Math.log10(raw))), unit = raw / power;
  return (unit >= 5 ? 5 : unit >= 2 ? 2 : 1) * power;
}

/** Samples a Gaussian kernel density across the domain. */
export function density(stats: Stats, lo: number, hi: number, bandwidth: number) {
  const xs: number[] = [], ys: number[] = [];
  const norm = 1 / (Math.max(1, stats.n) * bandwidth * Math.sqrt(2 * Math.PI));
  for (let i = 0; i < SAMPLES; i++) {
    const x = lo + ((hi - lo) * i) / (SAMPLES - 1);
    let sum = 0;
    for (const value of stats.sorted) { const u = (x - value) / bandwidth; if (u > -5 && u < 5) sum += Math.exp(-.5 * u * u); }
    xs.push(x); ys.push(sum * norm);
  }
  return { xs, ys };
}

export const heightAt = (shape: Shape, x: number) => {
  const { xs, ys } = shape;
  if (x <= xs[0]! || x >= xs[xs.length - 1]!) return 0;
  let i = 1;
  while (i < xs.length - 1 && xs[i]! < x) i++;
  const t = (x - xs[i - 1]!) / (xs[i]! - xs[i - 1]! || 1);
  return mix(ys[i - 1]!, ys[i]!, t);
};

export const subscribeNothing = () => () => {};

export function useReducedMotionSafe() {
  const hydrated = useSyncExternalStore(subscribeNothing, () => true, () => false);
  return !!useReducedMotion() && hydrated;
}
