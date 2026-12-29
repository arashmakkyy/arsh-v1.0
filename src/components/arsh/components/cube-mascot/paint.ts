import { CORNERS, FACES, faceCorners, makeProjector, polygonPath, roundedHullPath, type Vec3 } from "./geometry";
import type { CubePose } from "./pose";

export type CubeRefs = Record<string, SVGElement | null>;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const f2 = (n: number) => Math.round(n * 100) / 100;

/** Printed-line lengths cycle; a line changes length while invisible. */
const LINE_LENGTHS = [17, 29, 30, 24, 21, 27, 15, 31];

/**
 * Writes one frame into the SVG nodes. The cube is real 3D: corners rotate
 * and project each frame, the silhouette hull (rounded) clips the faces so
 * the outline stays soft while face edges stay exact, and the painted face
 * is mapped through each side face's projected plane.
 */
export function paintCube(refs: CubeRefs, pose: CubePose, age: number, compact: boolean, ground: boolean) {
  const set = (key: string, attr: string, value: string | number) =>
    refs[key]?.setAttribute(attr, String(value));
  const scale = compact ? 30 : 24;
  const cx = 50 + pose.shake;
  const cy = (compact ? 50 : 46.5) + pose.lift;
  const proj = makeProjector({ yaw: pose.yaw, pitch: pose.pitch, roll: pose.roll }, scale, cx, cy);

  const silhouette = roundedHullPath(CORNERS.map((c) => proj.point(c)), compact ? 5.5 : 4.6);
  set("clip", "d", silhouette);
  set("under", "d", silhouette);

  /* Contact shadow: the footprint hexagon on the ground plane. */
  if (ground && !compact) {
    const foot: Vec3[] = [];
    for (const x of [-1.06, 1.06]) for (const z of [-1.06, 1.06]) foot.push([x, -1.05, z]);
    const groundProj = makeProjector({ yaw: pose.yaw, pitch: 0, roll: 0 }, scale, 50, 46.5);
    set("shadow", "d", roundedHullPath(foot.map((c) => groundProj.point(c)), 5));
    set("shadow", "opacity", f2(pose.shadow * 0.6));
    set("shadow", "display", "inline");
  } else {
    set("shadow", "display", "none");
  }

  FACES.forEach((face, i) => {
    const facing = proj.facing(face.normal);
    const key = `fill${i}`;
    if (facing <= 0.001) {
      set(key, "display", "none");
    } else {
      set(key, "display", "inline");
      set(key, "d", polygonPath(faceCorners(face).map((c) => proj.point(c))));
      const el = refs[key] as SVGElement | null;
      if (el) el.style.fill = proj.tone(face.normal);
    }
    if (!face.side) return;
    paintFace(refs, i, pose, compact, proj, face.normal, face.u, face.v, proj.frontness(face.normal));
  });

  paintLines(refs, pose, age, ground && !compact);
  paintSparkles(refs, pose, age);
}

function paintFace(
  refs: CubeRefs, i: number, pose: CubePose, compact: boolean,
  proj: ReturnType<typeof makeProjector>, normal: Vec3, u: Vec3, v: Vec3, facing: number,
) {
  const set = (key: string, attr: string, value: string | number) =>
    refs[key]?.setAttribute(attr, String(value));
  const key = `feat${i}`;
  /* The face fades as its side turns edge-on and opens as it arrives. */
  const presence = clamp01((facing - 0.32) / 0.42);
  if (presence <= 0.01) {
    set(key, "display", "none");
    return;
  }
  set(key, "display", "inline");
  set(key, "opacity", f2(presence));
  const center = proj.point(normal);
  const pu = proj.point([normal[0] + u[0], normal[1] + u[1], normal[2] + u[2]]);
  const pv = proj.point([normal[0] + v[0], normal[1] + v[1], normal[2] + v[2]]);
  const a = (pu[0] - center[0]) / 50, b = (pu[1] - center[1]) / 50;
  const c = (pv[0] - center[0]) / 50, d = (pv[1] - center[1]) / 50;
  set(key, "transform", `matrix(${f2(a)} ${f2(b)} ${f2(c)} ${f2(d)} ${f2(center[0])} ${f2(center[1])})`);

  const open = clamp01((facing - 0.25) / 0.6);
  const eyeW = compact ? 13 : 10;
  const eyeH = Math.max(2.4, pose.eyeH * open * (compact ? 1.12 : 1));
  const eyeCy = pose.eyeY + pose.eyeH / 2 - 8.5;
  for (const side of [-1, 1]) {
    const ex = side * 14 + pose.eyeX;
    const eye = `eye${i}${side < 0 ? "L" : "R"}`;
    set(eye, "x", f2(ex - eyeW / 2));
    set(eye, "y", f2(eyeCy - eyeH / 2));
    set(eye, "width", eyeW);
    set(eye, "height", f2(eyeH));
    set(eye, "rx", eyeW / 2);
    set(eye, "opacity", f2(1 - pose.squint));
    const arc = `arc${i}${side < 0 ? "L" : "R"}`;
    const arcY = -4.75 + (pose.eyeY + 8.35);
    set(arc, "d", `M${f2(ex - 6.6)} ${f2(arcY)}Q${f2(ex)} ${f2(arcY - 12.4 * Math.max(0.12, pose.squint))} ${f2(ex + 6.6)} ${f2(arcY)}`);
    set(arc, "opacity", f2(pose.squint));
    const brow = `brow${i}${side < 0 ? "L" : "R"}`;
    const browY = -21.71 + pose.brow * 2.84;
    const innerY = browY - pose.brow * 5.5;
    set(brow, "d", `M${f2(side * 21 + pose.eyeX * 0.4)} ${f2(browY)}L${f2(side * 7 + pose.eyeX * 0.4)} ${f2(innerY)}`);
    set(brow, "opacity", f2(pose.brow));
  }
  const mouth = `mouth${i}`;
  if (compact) {
    set(mouth, "display", "none");
  } else {
    set(mouth, "display", "inline");
    const mx = pose.eyeX * 0.55;
    set(mouth, "d", `M${f2(mx - pose.mouthW)} ${f2(pose.mouthY)}Q${f2(mx)} ${f2(pose.mouthY + pose.mouthC)} ${f2(mx + pose.mouthW)} ${f2(pose.mouthY)}`);
  }
}

function paintLines(refs: CubeRefs, pose: CubePose, age: number, show: boolean) {
  const set = (key: string, attr: string, value: string | number) =>
    refs[key]?.setAttribute(attr, String(value));
  for (let i = 0; i < 4; i++) {
    const key = `line${i}`;
    if (!show || pose.lines <= 0) {
      set(key, "display", "none");
      continue;
    }
    /* A line prints every 360ms and slides along the ground for 1.44s. */
    const cycle = age / 0.36 + i;
    const p = (cycle % 4) / 4;
    const slot = Math.floor(cycle / 4) * 4 + i;
    const length = LINE_LENGTHS[slot % LINE_LENGTHS.length]!;
    const fade = Math.min(clamp01(p / 0.18), clamp01((1 - p) / 0.22));
    const slide = (1 - p) * 7;
    const sx = 20 - i * 2.2 + slide * 0.53;
    const sy = 79.2 + i * 2.0 - slide * 0.85;
    set(key, "display", "inline");
    set(key, "d", `M${f2(sx)} ${f2(sy)}L${f2(sx + length * 0.94)} ${f2(sy + length * 0.31)}`);
    set(key, "opacity", f2(fade * pose.lines));
  }
}

function paintSparkles(refs: CubeRefs, pose: CubePose, age: number) {
  const set = (key: string, attr: string, value: string | number) =>
    refs[key]?.setAttribute(attr, String(value));
  const s = pose.spark;
  if (s <= 0.01) {
    set("spark", "display", "none");
    set("spark2", "display", "none");
    return;
  }
  const rot = -24 + 24 * clamp01(age / 0.55) + 6 * Math.sin(age * 2.2);
  set("spark", "display", "inline");
  set("spark", "opacity", f2(Math.min(1, s)));
  set("spark", "transform", `translate(82.4 11.6) rotate(${f2(rot)}) scale(${f2(s * 0.94)})`);
  set("spark2", "display", "inline");
  set("spark2", "opacity", f2(Math.min(1, s)));
  set("spark2", "transform", `translate(95.12 24.08) rotate(${f2(-rot * 0.7)}) scale(${f2(s * 1.04)})`);
}
