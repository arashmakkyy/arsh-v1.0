import type { StickerShape } from "./types";

export interface Point {
  x: number;
  y: number;
}

export const add = (a: Point, b: Point): Point => ({ x: a.x + b.x, y: a.y + b.y });
export const sub = (a: Point, b: Point): Point => ({ x: a.x - b.x, y: a.y - b.y });
export const scale = (a: Point, k: number): Point => ({ x: a.x * k, y: a.y * k });
export const dot = (a: Point, b: Point): number => a.x * b.x + a.y * b.y;
export const length = (a: Point): number => Math.hypot(a.x, a.y);
export const unit = (a: Point): Point => {
  const len = length(a) || 1;
  return { x: a.x / len, y: a.y / len };
};
export const rotatePoint = (p: Point, deg: number): Point => {
  const rad = (deg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  return { x: p.x * cos - p.y * sin, y: p.x * sin + p.y * cos };
};
export const clamp = (v: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, v));

/** Die cut corner radius for a sticker box of the given size. */
export function shapeRadius(shape: StickerShape, w: number, h: number): number {
  if (shape === "circle") return Math.min(w, h) / 2;
  if (shape === "pill") return Math.min(w, h) / 2;
  return clamp(Math.min(w, h) * 0.23, 10, 20);
}

export interface Corner {
  /** Point on the die cut edge where the peel starts, in sticker-local px. */
  point: Point;
  /** Unit vector pointing from that point toward the sticker center. */
  inward: Point;
}

/** Nearest peel origin for a grab point: a rim point for circles, a corner otherwise. */
export function nearestCorner(
  shape: StickerShape,
  w: number,
  h: number,
  grab: Point,
): Corner {
  const center = { x: w / 2, y: h / 2 };
  if (shape === "circle") {
    const dir = unit(sub(grab, center));
    const radius = Math.min(w, h) / 2;
    return { point: add(center, scale(dir, radius)), inward: scale(dir, -1) };
  }
  const corners: Point[] = [
    { x: 0, y: 0 },
    { x: w, y: 0 },
    { x: w, y: h },
    { x: 0, y: h },
  ];
  let best = corners[0] as Point;
  let bestDist = Infinity;
  for (const corner of corners) {
    const dist = length(sub(grab, corner));
    if (dist < bestDist) {
      bestDist = dist;
      best = corner;
    }
  }
  return { point: best, inward: unit(sub(center, best)) };
}

/**
 * Where the grabbed corner has been pulled to. The pull direction may lean at
 * most 35 degrees away from the corner diagonal, so the fold stays a short,
 * clean corner fold.
 */
export function pullTarget(corner: Corner, grab: Point, pointer: Point): Point {
  const pull = sub(pointer, grab);
  const dist = length(pull);
  if (dist < 0.001) return corner.point;
  const diagonalAngle = Math.atan2(corner.inward.y, corner.inward.x);
  const pullAngle = Math.atan2(pull.y, pull.x);
  let lean = pullAngle - diagonalAngle;
  while (lean > Math.PI) lean -= Math.PI * 2;
  while (lean < -Math.PI) lean += Math.PI * 2;
  const maxLean = (35 * Math.PI) / 180;
  const clampedLean = clamp(lean, -maxLean, maxLean);
  const angle = diagonalAngle + clampedLean;
  return add(corner.point, { x: Math.cos(angle) * dist, y: Math.sin(angle) * dist });
}

function clipHalfPlane(poly: Point[], mid: Point, normal: Point, keepPositive: boolean): Point[] {
  const out: Point[] = [];
  const side = (p: Point) => dot(sub(p, mid), normal) * (keepPositive ? 1 : -1);
  for (let i = 0; i < poly.length; i += 1) {
    const current = poly[i] as Point;
    const previous = poly[(i + poly.length - 1) % poly.length] as Point;
    const currentSide = side(current);
    const previousSide = side(previous);
    if (currentSide >= 0) {
      if (previousSide < 0) {
        const t = previousSide / (previousSide - currentSide);
        out.push(add(previous, scale(sub(current, previous), t)));
      }
      out.push(current);
    } else if (previousSide >= 0) {
      const t = previousSide / (previousSide - currentSide);
      out.push(add(previous, scale(sub(current, previous), t)));
    }
  }
  return out;
}

const toPolygon = (poly: Point[]): string =>
  poly.length < 3
    ? "polygon(0px 0px, 0px 0px, 0px 0px)"
    : `polygon(${poly.map((p) => `${p.x.toFixed(2)}px ${p.y.toFixed(2)}px`).join(", ")})`;

export interface Fold {
  /** Clip for the printed front: the part still stuck down. */
  frontClip: string;
  /** Clip for the paper backing region before it is mirrored over the fold. */
  flapClip: string;
  /** Reflection across the fold line, foreshortened a touch toward the bend. */
  flapTransform: string;
  /** CSS gradient angle pointing from the corner toward the fold, for bend shade. */
  shadeAngle: number;
  /** How far the fold has travelled toward the center, 0 at the edge, 1 at the middle. */
  depth: number;
}

/**
 * Real fold geometry: the fold line is the perpendicular bisector between the
 * corner's resting point and where it has been pulled to, so the backing is
 * the corner region mirrored across that line.
 */
export function foldGeometry(w: number, h: number, corner: Point, target: Point): Fold | null {
  const pull = sub(target, corner);
  const dist = length(pull);
  if (dist < 0.75 || w <= 0 || h <= 0) return null;
  const normal = scale(pull, 1 / dist);
  const mid = add(corner, scale(pull, 0.5));
  const box: Point[] = [
    { x: 0, y: 0 },
    { x: w, y: 0 },
    { x: w, y: h },
    { x: 0, y: h },
  ];
  const front = clipHalfPlane(box, mid, normal, true);
  const flap = clipHalfPlane(box, mid, normal, false);
  // Reflection across the fold line, shrunk 4% along the normal toward the bend.
  const shrink = 0.04;
  const a = 1 - 2 * normal.x * normal.x + shrink * normal.x * normal.x;
  const b = -2 * normal.x * normal.y + shrink * normal.x * normal.y;
  const c = -2 * normal.x * normal.y + shrink * normal.x * normal.y;
  const d = 1 - 2 * normal.y * normal.y + shrink * normal.y * normal.y;
  const midDot = dot(mid, normal) * (2 - shrink);
  const e = midDot * normal.x;
  const f = midDot * normal.y;
  const center = { x: w / 2, y: h / 2 };
  const toCenter = length(sub(center, corner)) || 1;
  const depth = clamp(dot(sub(mid, corner), normal) / toCenter, 0, 1.5);
  return {
    frontClip: toPolygon(front),
    flapClip: toPolygon(flap),
    flapTransform: `matrix(${a.toFixed(5)}, ${b.toFixed(5)}, ${c.toFixed(5)}, ${d.toFixed(5)}, ${e.toFixed(2)}, ${f.toFixed(2)})`,
    shadeAngle: (Math.atan2(normal.x, -normal.y) * 180) / Math.PI,
    depth,
  };
}

/** Half extents of the rotated sticker box, for edge clamping. */
export function rotatedHalfExtents(w: number, h: number, rotateDeg: number): Point {
  const rad = (Math.abs(rotateDeg) * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  return { x: (w * cos + h * sin) / 2, y: (w * sin + h * cos) / 2 };
}

/** Clamp a sticker center inside the surface, accounting for its angle. */
export function clampCenter(
  center: Point,
  surfaceW: number,
  surfaceH: number,
  half: Point,
): Point {
  return {
    x: clamp(center.x, Math.min(half.x, surfaceW / 2), Math.max(surfaceW - half.x, surfaceW / 2)),
    y: clamp(center.y, Math.min(half.y, surfaceH / 2), Math.max(surfaceH - half.y, surfaceH / 2)),
  };
}

/** Rubber-band a carried center past the surface edges. */
export function rubberBand(
  center: Point,
  surfaceW: number,
  surfaceH: number,
  half: Point,
): Point {
  const clamped = clampCenter(center, surfaceW, surfaceH, half);
  const excess = sub(center, clamped);
  const soft = (v: number) => Math.sign(v) * Math.min(Math.abs(v) * 0.35, 56);
  return { x: clamped.x + soft(excess.x), y: clamped.y + soft(excess.y) };
}
