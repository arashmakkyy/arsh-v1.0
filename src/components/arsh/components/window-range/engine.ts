import type { WindowRangeValue } from "./types";

export const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));

export interface Domain {
  min: number;
  max: number;
  step: number;
  minSpan: number;
  maxSpan: number;
}

export const snap = (v: number, d: Domain) =>
  d.min + Math.round((v - d.min) / d.step) * d.step;

/** Clamp a window into the domain and span limits, snapping both ends. */
export function clampWindow([s, e]: WindowRangeValue, d: Domain): WindowRangeValue {
  let start = clamp(snap(s, d), d.min, d.max - d.minSpan);
  let end = clamp(snap(e, d), start + d.minSpan, d.max);
  if (end - start > d.maxSpan) end = start + d.maxSpan;
  if (end > d.max) {
    end = d.max;
    start = end - Math.min(d.maxSpan, Math.max(d.minSpan, end - start));
  }
  return [start, end];
}

/** Rubber-band a raw value past a limit: full travel inside, damped outside. */
export const rubber = (v: number, lo: number, hi: number) =>
  v < lo ? lo + (v - lo) * 0.32 : v > hi ? hi + (v - hi) * 0.32 : v;

export interface Spring {
  x: number;
  v: number;
}

/** One critically damped spring step toward target (stiffness k, dt seconds). */
export function stepSpring(s: Spring, target: number, k: number, dt: number) {
  const c = 2 * Math.sqrt(k);
  const a = k * (target - s.x) - c * s.v;
  s.v += a * dt;
  s.x += s.v * dt;
  return Math.abs(target - s.x) < 0.001 && Math.abs(s.v) < 0.01;
}

/**
 * Smooth area + line paths for the series in a 1000x100 viewBox, scaled
 * with headroom above the peak and air below the trough so the shape sits
 * in the plot the way analytics charts draw it.
 */
export function chartPaths(data: readonly number[]) {
  const n = data.length;
  if (n === 0) return { line: "", area: "", lastY: 100 };
  const lo = Math.min(...data);
  const hi = Math.max(...data);
  const range = Math.max(hi - lo, 1e-9);
  const yLo = lo - range * 0.35;
  const yHi = hi + range * 0.16;
  const px = (i: number) => (n === 1 ? 500 : (i / (n - 1)) * 1000);
  const py = (v: number) => 100 - ((v - yLo) / (yHi - yLo)) * 100;
  const pts = data.map((v, i) => [px(i), py(v)] as const);
  let line = `M${pts[0]![0].toFixed(2)},${pts[0]![1].toFixed(2)}`;
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)]!;
    const p1 = pts[i]!;
    const p2 = pts[i + 1]!;
    const p3 = pts[Math.min(n - 1, i + 2)]!;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    line += `C${c1x.toFixed(2)},${c1y.toFixed(2)} ${c2x.toFixed(2)},${c2y.toFixed(2)} ${p2[0].toFixed(2)},${p2[1].toFixed(2)}`;
  }
  return { line, area: `${line}L1000,100L0,100Z`, lastY: py(data[n - 1]!) };
}
