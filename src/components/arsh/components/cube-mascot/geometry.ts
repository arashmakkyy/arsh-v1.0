/** Minimal 3D math for the isometric cube: rotate eight corners, project
 *  orthographically through a fixed camera, shade faces by their normal. */

export type Vec3 = [number, number, number];
export type Vec2 = [number, number];

const D = Math.PI / 180;

/* Camera basis tuned so the rest pose matches the reference framing:
   front face on the left, shaded side on the right, top face above. */
const CAM_R: Vec3 = [0.838, 0.015, 0.545];
const CAM_U: Vec3 = [-0.303, 0.844, 0.443];
const VIEW: Vec3 = [0.453, 0.536, -0.712];
const LIGHT: Vec3 = [-0.35, 0.75, -0.55];

const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

export interface Rotation { yaw: number; pitch: number; roll: number }

/** Yaw about Y, pitch about X, roll about Z (degrees). */
export function rotate([x, y, z]: Vec3, { yaw, pitch, roll }: Rotation): Vec3 {
  const cy = Math.cos(yaw * D), sy = Math.sin(yaw * D);
  let px = x * cy + z * sy, py = y, pz = -x * sy + z * cy;
  const cp = Math.cos(pitch * D), sp = Math.sin(pitch * D);
  [py, pz] = [py * cp - pz * sp, py * sp + pz * cp];
  const cr = Math.cos(roll * D), sr = Math.sin(roll * D);
  [px, py] = [px * cr - py * sr, px * sr + py * cr];
  return [px, py, pz];
}

export interface Projector {
  point: (p: Vec3) => Vec2;
  facing: (n: Vec3) => number;
  /** Alignment with the rest front direction; 1 when a side is at the front. */
  frontness: (n: Vec3) => number;
  tone: (n: Vec3) => string;
}

export function makeProjector(rot: Rotation, scale: number, cx: number, cy: number): Projector {
  const point = (p: Vec3): Vec2 => {
    const r = rotate(p, rot);
    return [cx + dot(r, CAM_R) * scale, cy - dot(r, CAM_U) * scale];
  };
  const facing = (n: Vec3) => dot(rotate(n, rot), VIEW);
  const frontness = (n: Vec3) => dot(rotate(n, rot), [0, 0, -1]);
  const tone = (n: Vec3) => {
    const v = dot(rotate(n, rot), LIGHT);
    if (v >= 0.55) {
      const k = Math.min(100, Math.round(((v - 0.55) / 0.2) * 100));
      return `color-mix(in oklab, var(--cube-front), var(--cube-top) ${k}%)`;
    }
    const k = Math.min(100, Math.round(((0.55 - v) / 0.9) * 100));
    return `color-mix(in oklab, var(--cube-front), var(--cube-side) ${k}%)`;
  };
  return { point, facing, frontness, tone };
}

export interface FaceDef {
  normal: Vec3;
  /** Local +x axis of the painted face plane. */
  u: Vec3;
  /** Local +y (down) axis of the painted face plane. */
  v: Vec3;
  /** Side faces can carry the painted face; top/bottom cannot. */
  side: boolean;
}

export const FACES: FaceDef[] = [
  { normal: [0, 0, -1], u: [1, 0, 0], v: [0, -1, 0], side: true },
  { normal: [1, 0, 0], u: [0, 0, 1], v: [0, -1, 0], side: true },
  { normal: [0, 0, 1], u: [-1, 0, 0], v: [0, -1, 0], side: true },
  { normal: [-1, 0, 0], u: [0, 0, -1], v: [0, -1, 0], side: true },
  { normal: [0, 1, 0], u: [1, 0, 0], v: [0, 0, 1], side: false },
  { normal: [0, -1, 0], u: [1, 0, 0], v: [0, 0, -1], side: false },
];

const add = (a: Vec3, b: Vec3, s = 1): Vec3 => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];

export function faceCorners(face: FaceDef): Vec3[] {
  const c = face.normal;
  return [
    add(add(c, face.u, -1), face.v, -1),
    add(add(c, face.u, 1), face.v, -1),
    add(add(c, face.u, 1), face.v, 1),
    add(add(c, face.u, -1), face.v, 1),
  ];
}

export const CORNERS: Vec3[] = [];
for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) CORNERS.push([x, y, z]);

const fmt = (n: number) => Math.round(n * 100) / 100;

export function polygonPath(pts: Vec2[]): string {
  return pts.map(([x, y], i) => `${i === 0 ? "M" : "L"}${fmt(x)} ${fmt(y)}`).join("") + "Z";
}

/** Convex hull (Andrew monotone chain) of projected points. */
function hull(points: Vec2[]): Vec2[] {
  const pts = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o: Vec2, a: Vec2, b: Vec2) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower: Vec2[] = [], upper: Vec2[] = [];
  for (const p of pts) {
    while (lower.length >= 2 && cross(lower[lower.length - 2]!, lower[lower.length - 1]!, p) <= 0) lower.pop();
    lower.push(p);
  }
  for (let i = pts.length - 1; i >= 0; i--) {
    const p = pts[i]!;
    while (upper.length >= 2 && cross(upper[upper.length - 2]!, upper[upper.length - 1]!, p) <= 0) upper.pop();
    upper.push(p);
  }
  lower.pop(); upper.pop();
  return lower.concat(upper);
}

/** Rounded silhouette: hull with quadratic corners of the given radius. */
export function roundedHullPath(points: Vec2[], radius: number): string {
  const h = hull(points);
  const n = h.length;
  let d = "";
  for (let i = 0; i < n; i++) {
    const prev = h[(i + n - 1) % n]!, cur = h[i]!, next = h[(i + 1) % n]!;
    const toward = (to: Vec2): Vec2 => {
      const dx = to[0] - cur[0], dy = to[1] - cur[1];
      const len = Math.hypot(dx, dy) || 1;
      const r = Math.min(radius, len / 2);
      return [cur[0] + (dx / len) * r, cur[1] + (dy / len) * r];
    };
    const a = toward(prev), b = toward(next);
    d += `${i === 0 ? "M" : "L"}${fmt(a[0])} ${fmt(a[1])}Q${fmt(cur[0])} ${fmt(cur[1])} ${fmt(b[0])} ${fmt(b[1])}`;
  }
  return d + "Z";
}
