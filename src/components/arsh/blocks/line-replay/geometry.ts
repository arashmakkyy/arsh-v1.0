import type { ReplayMoment, ReplayPoint } from "./types";

export function interpolate(data: ReplayPoint[], time: number, key: "value" | "baseline"): number {
  if (!data.length) return 0;
  const first = data[0]!;
  const last = data[data.length - 1]!;
  if (time <= first.time) return first[key] ?? 0;
  if (time >= last.time) return last[key] ?? 0;
  let lo = 0;
  let hi = data.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (data[mid]!.time <= time) lo = mid;
    else hi = mid;
  }
  const a = data[lo]!;
  const b = data[hi]!;
  const span = b.time - a.time || 1;
  const f = (time - a.time) / span;
  return (a[key] ?? 0) + ((b[key] ?? 0) - (a[key] ?? 0)) * f;
}

export function peakSoFar(data: ReplayPoint[], time: number): { value: number; time: number } {
  let best = { value: -Infinity, time: data[0]?.time ?? 0 };
  for (const p of data) {
    if (p.time > time) break;
    if (p.value > best.value) best = { value: p.value, time: p.time };
  }
  const current = interpolate(data, time, "value");
  if (current > best.value) best = { value: current, time };
  return best;
}

/** Rise to the highest point in the next hour; incidents report the dip over 20 minutes. */
export function momentEffect(
  data: ReplayPoint[],
  moment: ReplayMoment,
  formatValue: (value: number) => string,
): { text: string; window: number } {
  const at = interpolate(data, moment.time, "value");
  if (moment.kind === "incident") {
    let min = at;
    for (const p of data) {
      if (p.time >= moment.time && p.time <= moment.time + 20) min = Math.min(min, p.value);
    }
    const pct = at ? Math.round((min / at - 1) * 100) : 0;
    return { text: `${pct < 0 ? "−" : "+"}${Math.abs(pct)}% in 20 minutes`, window: 20 };
  }
  let max = at;
  for (const p of data) {
    if (p.time >= moment.time && p.time <= moment.time + 60) max = Math.max(max, p.value);
  }
  return { text: `+${formatValue(max - at)} in the next hour`, window: 60 };
}

export function niceCeil(value: number): number {
  if (value <= 0) return 1;
  const pow = 10 ** Math.floor(Math.log10(value));
  for (const step of [1, 1.25, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) {
    if (step * pow >= value) return step * pow;
  }
  return 10 * pow;
}

export function formatAxis(value: number): string {
  if (value === 0) return "0";
  if (Math.abs(value) >= 1000) {
    const k = value / 1000;
    return `${Number.isInteger(k) ? k : k.toFixed(1)}k`;
  }
  return `${Math.round(value)}`;
}

export interface Plot {
  width: number;
  height: number;
  left: number;
  right: number;
  top: number;
  bottom: number;
  yMax: number;
  x: (time: number) => number;
  y: (value: number) => number;
  timeAt: (px: number) => number;
}

export function makePlot(
  width: number,
  height: number,
  compact: boolean,
  t0: number,
  t1: number,
  yMax: number,
): Plot {
  const left = compact ? 30 : 40;
  const right = width - 16;
  const top = 64;
  const bottom = height - 32;
  return {
    width,
    height,
    left,
    right,
    top,
    bottom,
    yMax,
    x: (time) => left + ((time - t0) / (t1 - t0 || 1)) * (right - left),
    y: (value) => bottom - (value / yMax) * (bottom - top),
    timeAt: (px) => t0 + ((px - left) / (right - left || 1)) * (t1 - t0),
  };
}

export function linePath(points: { x: number; y: number }[]): string {
  return points.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join("");
}
