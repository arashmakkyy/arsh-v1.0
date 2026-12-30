import type { ScatterAxis, ScatterPoint } from "./types";

export interface Plot {
  width: number;
  height: number;
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export const makePlot = (width: number, height: number): Plot => ({
  width,
  height,
  left: 44,
  right: width - 16,
  top: 14,
  bottom: height - 30,
});

export const scaleX = (plot: Plot, axis: ScatterAxis, value: number) =>
  plot.left +
  ((value - axis.min) / (axis.max - axis.min)) * (plot.right - plot.left);

export const scaleY = (plot: Plot, axis: ScatterAxis, value: number) =>
  plot.bottom -
  ((value - axis.min) / (axis.max - axis.min)) * (plot.bottom - plot.top);

export interface XY {
  x: number;
  y: number;
}

export const toXY = (
  plot: Plot,
  xAxis: ScatterAxis,
  yAxis: ScatterAxis,
  points: ScatterPoint[],
): XY[] =>
  points.map((p) => ({
    x: scaleX(plot, xAxis, p.x),
    y: scaleY(plot, yAxis, p.y),
  }));

/** Catmull-Rom spline as cubic Béziers (tension 1/6), like the reference. */
export function smoothPath(pts: XY[]): string {
  if (pts.length === 0) return "";
  const first = pts[0] as XY;
  let d = `M${first.x.toFixed(2)} ${first.y.toFixed(2)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)] as XY;
    const p1 = pts[i] as XY;
    const p2 = pts[i + 1] as XY;
    const p3 = pts[Math.min(pts.length - 1, i + 2)] as XY;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += `C${c1x.toFixed(2)} ${c1y.toFixed(2)} ${c2x.toFixed(2)} ${c2y.toFixed(2)} ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return d;
}

/** Sample the spline: 24 samples per segment, with cumulative lengths. */
export function sampleSpline(pts: XY[], perSegment = 24) {
  const samples: XY[] = [];
  const segStart: number[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    segStart.push(samples.length);
    const p0 = pts[Math.max(0, i - 1)] as XY;
    const p1 = pts[i] as XY;
    const p2 = pts[i + 1] as XY;
    const p3 = pts[Math.min(pts.length - 1, i + 2)] as XY;
    for (let s = 0; s < perSegment; s++) {
      const t = s / perSegment;
      const t2 = t * t;
      const t3 = t2 * t;
      samples.push({
        x:
          0.5 *
          (2 * p1.x +
            (-p0.x + p2.x) * t +
            (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
            (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
        y:
          0.5 *
          (2 * p1.y +
            (-p0.y + p2.y) * t +
            (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
            (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
      });
    }
  }
  const last = pts[pts.length - 1];
  if (last) samples.push({ ...last });
  const lengths = [0];
  for (let i = 1; i < samples.length; i++) {
    const a = samples[i - 1] as XY;
    const b = samples[i] as XY;
    lengths.push((lengths[i - 1] as number) + Math.hypot(b.x - a.x, b.y - a.y));
  }
  const total = lengths[lengths.length - 1] ?? 0;
  /** Position + tangent angle at fractional month index t (0..n-1). */
  const at = (t: number): XY & { angle: number } => {
    const clamped = Math.max(0, Math.min(pts.length - 1, t));
    const seg = Math.min(pts.length - 2, Math.floor(clamped));
    const idx = Math.min(
      samples.length - 1,
      (segStart[seg] ?? 0) + Math.round((clamped - seg) * perSegment),
    );
    const p = samples[idx] as XY;
    const q = samples[Math.min(samples.length - 1, idx + 1)] as XY;
    const r = samples[Math.max(0, idx - 1)] as XY;
    return { ...p, angle: Math.atan2(q.y - r.y, q.x - r.x) };
  };
  /** Fraction of total path length covered up to fractional month t. */
  const fractionAt = (t: number) => {
    if (total === 0) return 0;
    const clamped = Math.max(0, Math.min(pts.length - 1, t));
    const seg = Math.min(pts.length - 2, Math.floor(clamped));
    const idx = Math.min(
      samples.length - 1,
      (segStart[seg] ?? 0) + Math.round((clamped - seg) * perSegment),
    );
    return (lengths[idx] ?? 0) / total;
  };
  return { samples, at, fractionAt };
}

export const ticks = (axis: ScatterAxis) => {
  const out: number[] = [];
  for (let v = axis.min; v <= axis.max + 0.001; v += axis.step) out.push(v);
  return out;
};
