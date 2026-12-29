import type { WhiteboardPoint, WhiteboardShape } from "./types";

export type Pt = WhiteboardPoint;

export const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);
const f = (n: number) => Math.round(n * 10) / 10;

export function pathLength(pts: Pt[]): number {
  let total = 0;
  for (let i = 1; i < pts.length; i++) total += dist(pts[i - 1]!, pts[i]!);
  return total;
}

/** Resample a polyline to roughly even spacing. */
export function resample(pts: Pt[], step: number): Pt[] {
  if (pts.length < 2) return pts.slice();
  const out: Pt[] = [pts[0]!];
  let carry = 0;
  for (let i = 1; i < pts.length; i++) {
    let a = pts[i - 1]!;
    const b = pts[i]!;
    let seg = dist(a, b);
    while (carry + seg >= step && seg > 0) {
      const t = (step - carry) / seg;
      const p = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
      out.push(p);
      a = p;
      seg = dist(a, b);
      carry = 0;
    }
    carry += seg;
  }
  const last = pts[pts.length - 1]!;
  if (dist(out[out.length - 1]!, last) > step * 0.35) out.push(last);
  return out;
}

/** Smooth open polyline as a path (Catmull-Rom to cubic). */
export function smoothPath(pts: Pt[], close = false): string {
  if (pts.length < 2) return pts.length ? `M${f(pts[0]!.x)} ${f(pts[0]!.y)}` : "";
  const at = (i: number) =>
    close ? pts[(i + pts.length) % pts.length]! : pts[Math.max(0, Math.min(pts.length - 1, i))]!;
  let d = `M${f(pts[0]!.x)} ${f(pts[0]!.y)}`;
  const n = close ? pts.length : pts.length - 1;
  for (let i = 0; i < n; i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    d += `C${f(c1.x)} ${f(c1.y)} ${f(c2.x)} ${f(c2.y)} ${f(p2.x)} ${f(p2.y)}`;
  }
  return close ? d + "Z" : d;
}

/** Filled ink outline from a centerline with a width per point. */
export function outlinePath(pts: Pt[], widths: number[]): string {
  if (pts.length < 2) return "";
  const left: Pt[] = [];
  const right: Pt[] = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)]!;
    const b = pts[Math.min(pts.length - 1, i + 1)]!;
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const nx = (-(b.y - a.y) / len) * (widths[i]! / 2);
    const ny = ((b.x - a.x) / len) * (widths[i]! / 2);
    left.push({ x: pts[i]!.x + nx, y: pts[i]!.y + ny });
    right.push({ x: pts[i]!.x - nx, y: pts[i]!.y - ny });
  }
  return smoothPath(left) + smoothPath(right.reverse()).replace(/^M/, "L") + "Z";
}

export interface Recognized {
  shape: Exclude<WhiteboardShape, "freehand">;
  /** Clean centerline sampled to match the raw point count and direction. */
  clean: Pt[];
  /** Exact vector path for the settled shape. */
  path: string;
}

function bbox(pts: Pt[]) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const p of pts) {
    minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x);
    minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y);
  }
  return { minX, minY, maxX, maxY, w: maxX - minX, h: maxY - minY };
}

function signedArea(pts: Pt[]): number {
  let a = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i]!, q = pts[(i + 1) % pts.length]!;
    a += p.x * q.y - q.x * p.y;
  }
  return a / 2;
}

/** Sample a closed clean outline starting nearest the raw start, same winding. */
function matchClosed(raw: Pt[], outline: Pt[], count: number): Pt[] {
  const dense = resample([...outline, outline[0]!], 4);
  let start = 0, best = Infinity;
  dense.forEach((p, i) => {
    const d = dist(p, raw[0]!);
    if (d < best) { best = d; start = i; }
  });
  const ordered = [...dense.slice(start), ...dense.slice(0, start)];
  if (Math.sign(signedArea(ordered)) !== Math.sign(signedArea(raw))) ordered.reverse();
  const total = pathLength([...ordered, ordered[0]!]);
  return resample([...ordered, ordered[0]!], Math.max(2, total / count)).slice(0, count);
}

function ellipseOutline(cx: number, cy: number, rx: number, ry: number): Pt[] {
  return Array.from({ length: 72 }, (_, i) => {
    const a = (i / 72) * Math.PI * 2;
    return { x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry };
  });
}

function cornersOf(pts: Pt[], epsilon: number): Pt[] {
  // Ramer-Douglas-Peucker on the closed loop, anchored at the farthest pair.
  let ai = 0, bi = 0, best = -1;
  pts.forEach((p, i) => pts.forEach((q, j) => {
    const d = dist(p, q);
    if (d > best) { best = d; ai = i; bi = j; }
  }));
  const chain = (from: number, to: number) => {
    const out: Pt[] = [];
    let i = from;
    for (;;) { out.push(pts[i]!); if (i === to) break; i = (i + 1) % pts.length; }
    return out;
  };
  const rdp = (line: Pt[]): Pt[] => {
    if (line.length < 3) return line;
    const a = line[0]!, b = line[line.length - 1]!;
    const len = dist(a, b) || 1;
    let idx = -1, max = 0;
    line.forEach((p, i) => {
      const d = Math.abs((b.y - a.y) * p.x - (b.x - a.x) * p.y + b.x * a.y - b.y * a.x) / len;
      if (d > max) { max = d; idx = i; }
    });
    if (max <= epsilon) return [a, b];
    return [...rdp(line.slice(0, idx + 1)).slice(0, -1), ...rdp(line.slice(idx))];
  };
  const c1 = rdp(chain(ai, bi));
  const c2 = rdp(chain(bi, ai));
  return [...c1.slice(0, -1), ...c2.slice(0, -1)];
}

export function recognize(rawIn: Pt[]): Recognized | null {
  const raw = resample(rawIn, 7);
  if (raw.length < 4) return null;
  const box = bbox(raw);
  const size = Math.max(box.w, box.h);
  if (size < 46) return null;
  const start = raw[0]!, end = raw[raw.length - 1]!;
  const chord = dist(start, end);
  const closed = chord < size * 0.34 && pathLength(raw) > size * 2.1;

  if (!closed) {
    // Line: low deviation from the chord, snapped to 0/45/90 degrees when close.
    if (chord < 60) return null;
    let maxDev = 0;
    for (const p of raw) {
      const d = Math.abs((end.y - start.y) * p.x - (end.x - start.x) * p.y + end.x * start.y - end.y * start.x) / chord;
      maxDev = Math.max(maxDev, d);
    }
    if (maxDev > chord * 0.075) return null;
    let angle = Math.atan2(end.y - start.y, end.x - start.x);
    const snapped = Math.round(angle / (Math.PI / 4)) * (Math.PI / 4);
    if (Math.abs(angle - snapped) < 0.21) angle = snapped;
    const mid = { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 };
    const half = { x: Math.cos(angle) * chord / 2, y: Math.sin(angle) * chord / 2 };
    const a = { x: mid.x - half.x, y: mid.y - half.y };
    const b = { x: mid.x + half.x, y: mid.y + half.y };
    const clean = raw.map((_, i) => {
      const t = i / (raw.length - 1);
      return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
    });
    return { shape: "line", clean, path: `M${f(a.x)} ${f(a.y)}L${f(b.x)} ${f(b.y)}` };
  }

  const corners = cornersOf(raw, size * 0.055);
  if (corners.length === 3 || corners.length === 4) {
    let outline = corners;
    let shape: Recognized["shape"] = corners.length === 3 ? "triangle" : "quadrilateral";
    if (corners.length === 4) {
      const sides = corners.map((p, i) => dist(p, corners[(i + 1) % 4]!));
      const rightish = corners.every((p, i) => {
        const prev = corners[(i + 3) % 4]!, next = corners[(i + 1) % 4]!;
        const v1 = { x: p.x - prev.x, y: p.y - prev.y };
        const v2 = { x: next.x - p.x, y: next.y - p.y };
        const cos = (v1.x * v2.x + v1.y * v2.y) / ((Math.hypot(v1.x, v1.y) * Math.hypot(v2.x, v2.y)) || 1);
        return Math.abs(cos) < 0.42;
      });
      const opposite = Math.abs(sides[0]! - sides[2]!) < size * 0.3 && Math.abs(sides[1]! - sides[3]!) < size * 0.3;
      if (rightish && opposite) {
        const level = corners.every((p, i) => {
          const q = corners[(i + 1) % 4]!;
          const ang = Math.abs(Math.atan2(q.y - p.y, q.x - p.x)) % (Math.PI / 2);
          return Math.min(ang, Math.PI / 2 - ang) < 0.16;
        });
        if (level) {
          outline = [
            { x: box.minX, y: box.minY }, { x: box.maxX, y: box.minY },
            { x: box.maxX, y: box.maxY }, { x: box.minX, y: box.maxY },
          ];
        }
        shape = Math.abs(box.w - box.h) / size < 0.14 ? "square" : "rectangle";
        if (shape === "square" && level) {
          const s = (box.w + box.h) / 2;
          const cx = (box.minX + box.maxX) / 2, cy = (box.minY + box.maxY) / 2;
          outline = [
            { x: cx - s / 2, y: cy - s / 2 }, { x: cx + s / 2, y: cy - s / 2 },
            { x: cx + s / 2, y: cy + s / 2 }, { x: cx - s / 2, y: cy + s / 2 },
          ];
        }
      }
    }
    const path = outline.map((p, i) => `${i ? "L" : "M"}${f(p.x)} ${f(p.y)}`).join("") + "Z";
    return { shape, clean: matchClosed(raw, outline, raw.length), path };
  }

  // Ellipse / circle by radial fit against the bounding box.
  const cx = (box.minX + box.maxX) / 2, cy = (box.minY + box.maxY) / 2;
  let rx = box.w / 2, ry = box.h / 2;
  let err = 0;
  for (const p of raw) {
    const v = Math.hypot((p.x - cx) / rx, (p.y - cy) / ry);
    err += Math.abs(v - 1);
  }
  if (err / raw.length > 0.14) return null;
  const isCircle = Math.abs(rx - ry) / Math.max(rx, ry) < 0.2;
  if (isCircle) { const r = (rx + ry) / 2; rx = r; ry = r; }
  const path = `M${f(cx + rx)} ${f(cy)}A${f(rx)} ${f(ry)} 0 1 1 ${f(cx - rx)} ${f(cy)}A${f(rx)} ${f(ry)} 0 1 1 ${f(cx + rx)} ${f(cy)}Z`;
  return {
    shape: isCircle ? "circle" : "ellipse",
    clean: matchClosed(raw, ellipseOutline(cx, cy, rx, ry), raw.length),
    path,
  };
}
