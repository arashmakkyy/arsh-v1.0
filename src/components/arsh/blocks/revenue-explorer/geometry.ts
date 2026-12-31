export interface Pt { x: number; y: number }

// Catmull-Rom spline through points, emitted as cubic beziers.
export function smoothPath(pts: Pt[]): string {
  if (pts.length < 2) return pts.length ? `M${pts[0]!.x},${pts[0]!.y}` : "";
  let d = `M${pts[0]!.x.toFixed(1)},${pts[0]!.y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)]!;
    const p1 = pts[i]!;
    const p2 = pts[i + 1]!;
    const p3 = pts[Math.min(pts.length - 1, i + 2)]!;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += `C${c1x.toFixed(1)},${c1y.toFixed(1)},${c2x.toFixed(1)},${c2y.toFixed(1)},${p2.x.toFixed(1)},${p2.y.toFixed(1)}`;
  }
  return d;
}

export function areaPath(top: Pt[], baseY: number): string {
  if (!top.length) return "";
  const first = top[0]!;
  const last = top[top.length - 1]!;
  return `${smoothPath(top)}L${last.x.toFixed(1)},${baseY.toFixed(1)}L${first.x.toFixed(1)},${baseY.toFixed(1)}Z`;
}

// Area between an upper curve and a lower curve (stacked band).
export function bandPath(top: Pt[], bottom: Pt[]): string {
  if (!top.length) return "";
  const rev = [...bottom].reverse();
  return `${smoothPath(top)}L${rev[0]!.x.toFixed(1)},${rev[0]!.y.toFixed(1)}${smoothPath(rev).slice(smoothPath(rev).indexOf("C"))}Z`;
}

export function domainFor(max: number, min: number): [number, number] {
  const span = Math.max(10, max - min);
  return [min - span * 0.045, max + span * 0.1];
}

export function ticksFor(min: number, max: number, step: number): number[] {
  const out: number[] = [];
  for (let v = Math.ceil(min / step) * step; v <= max; v += step) out.push(v);
  return out;
}

export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
