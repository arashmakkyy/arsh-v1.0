/**
 * Spring integration and SVG path geometry for the slide-to-confirm
 * control. Coordinates are logical: x grows from the inline-start edge,
 * the caller mirrors for RTL when painting.
 */

export interface Spring {
  value: number;
  velocity: number;
  target: number;
  stiffness: number;
  damping: number;
}

export function spring(
  value: number,
  stiffness: number,
  damping: number,
): Spring {
  return { value, velocity: 0, target: value, stiffness, damping };
}

/** Advance one spring; returns true while it is still visibly moving. */
export function step(s: Spring, dt: number): boolean {
  const force = (s.target - s.value) * s.stiffness - s.velocity * s.damping;
  s.velocity += force * dt;
  s.value += s.velocity * dt;
  if (Math.abs(s.target - s.value) < 0.01 && Math.abs(s.velocity) < 0.05) {
    s.value = s.target;
    s.velocity = 0;
    return false;
  }
  return true;
}

export const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));

/** Rubber-band resistance past either end of the travel. */
export function rubber(value: number, max: number): number {
  if (value < 0) return -Math.pow(-value, 0.72) * 2.2;
  if (value > max) return max + Math.pow(value - max, 0.72) * 2.2;
  return value;
}

type Pt = [number, number];

/** Smooth closed path through sampled outline points. */
function smoothClosed(points: Pt[]): string {
  const n = points.length;
  if (n < 3) return "";
  const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let d = "";
  let m = mid(points[n - 1]!, points[0]!);
  d += `M${m[0].toFixed(2)} ${m[1].toFixed(2)}`;
  for (let i = 0; i < n; i++) {
    const p = points[i]!;
    const next = mid(p, points[(i + 1) % n]!);
    d += `Q${p[0].toFixed(2)} ${p[1].toFixed(2)} ${next[0].toFixed(2)} ${next[1].toFixed(2)}`;
  }
  return d + "Z";
}

export interface TrackGeometry {
  width: number;
  height: number;
  /** 0 = full track, 1 = drawn into a circle at the inline-end. */
  collapse: number;
  /** Thumb centre in logical coordinates. */
  thumbX: number;
  /** Membrane swell amount, roughly 0..1 (may overshoot). */
  swell: number;
  /** Extra width from pulling past the end. */
  stretch: number;
}

/**
 * Track outline: a pill whose long edges bulge outward around the
 * pressed thumb, and whose start edge retreats as it collapses.
 */
export function trackPath(g: TrackGeometry): string {
  const { width: w, height: h, collapse: c, thumbX, swell, stretch } = g;
  const cy = h / 2 + 8;
  const r = h / 2;
  const left = c * (w - h);
  const right = w + stretch;
  const bulge = (x: number) =>
    swell * 3.2 * Math.exp(-Math.pow((x - thumbX) / (r * 1.9), 2));
  const points: Pt[] = [];
  const steps = 28;
  for (let i = 0; i <= steps; i++) {
    const x = left + r + ((right - r - (left + r)) * i) / steps;
    points.push([x, cy - r - bulge(x)]);
  }
  for (let i = 1; i < 10; i++) {
    const a = -Math.PI / 2 + (Math.PI * i) / 10;
    points.push([right - r + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  for (let i = steps; i >= 0; i--) {
    const x = left + r + ((right - r - (left + r)) * i) / steps;
    points.push([x, cy + r + bulge(x)]);
  }
  for (let i = 1; i < 10; i++) {
    const a = Math.PI / 2 + (Math.PI * i) / 10;
    points.push([left + r + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  return smoothClosed(points);
}

export interface FillGeometry {
  height: number;
  /** Thumb centre in logical coordinates. */
  thumbX: number;
  /** Lagging tail centre of the liquid body. */
  tailX: number;
  /** Collapse amount; the body gathers around the thumb. */
  collapse: number;
}

/**
 * Liquid fill: a full-height body from the start edge to the tail,
 * joined to the thumb by a bridge that necks down as they pull apart.
 */
export function fillPath(g: FillGeometry): string {
  const { height: h, thumbX, tailX, collapse: c } = g;
  const cy = h / 2 + 8;
  const r = (h - 10) / 2;
  const startCx = 5 + r;
  const bodyEnd = Math.max(startCx, tailX);
  const dist = Math.abs(thumbX - bodyEnd);
  const neck = r * clamp(1 - dist / 720, 0.55, 1);
  const leftCx = startCx + c * (thumbX - startCx);
  const top = cy - r;
  const bottom = cy + r;
  const bridgeTop = cy - neck;
  const bridgeBottom = cy + neck;
  const midX = (bodyEnd + thumbX) / 2;
  return [
    `M${leftCx.toFixed(2)} ${top.toFixed(2)}`,
    `L${bodyEnd.toFixed(2)} ${top.toFixed(2)}`,
    `C${midX.toFixed(2)} ${top.toFixed(2)} ${midX.toFixed(2)} ${bridgeTop.toFixed(2)} ${thumbX.toFixed(2)} ${bridgeTop.toFixed(2)}`,
    `A${r.toFixed(2)} ${r.toFixed(2)} 0 0 1 ${thumbX.toFixed(2)} ${bridgeBottom.toFixed(2)}`,
    `C${midX.toFixed(2)} ${bridgeBottom.toFixed(2)} ${midX.toFixed(2)} ${bottom.toFixed(2)} ${bodyEnd.toFixed(2)} ${bottom.toFixed(2)}`,
    `L${leftCx.toFixed(2)} ${bottom.toFixed(2)}`,
    `A${r.toFixed(2)} ${r.toFixed(2)} 0 0 1 ${leftCx.toFixed(2)} ${top.toFixed(2)}`,
    "Z",
  ].join("");
}

const CHEVRON: Pt[] = [
  [-2.5, -6.5],
  [3.5, 0],
  [-2.5, 6.5],
];
const CHECK: Pt[] = [
  [-7, 0.5],
  [-2, 5.5],
  [7.5, -5.5],
];

/** Chevron points gliding into the success check as `morph` goes 0→1. */
export function inkPath(morph: number): string {
  const pts = CHEVRON.map((p, i): Pt => {
    const q = CHECK[i]!;
    return [p[0] + (q[0] - p[0]) * morph, p[1] + (q[1] - p[1]) * morph];
  });
  const [a, b, c] = pts as [Pt, Pt, Pt];
  return `M${a[0].toFixed(2)} ${a[1].toFixed(2)}L${b[0].toFixed(2)} ${b[1].toFixed(2)}L${c[0].toFixed(2)} ${c[1].toFixed(2)}`;
}
