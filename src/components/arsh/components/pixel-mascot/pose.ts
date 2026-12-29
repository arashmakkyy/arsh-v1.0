import type { PixelMascotStatus } from "./labels";

/** Discrete sprite pose; every field moves in whole pixels on a 40ms clock. */
export interface Pose {
  bodyX: number;
  bodyY: number;
  eyeX: number;
  eyeY: number;
  eyeH: number;
  armY: number;
  cloud: number; // 0..1 stepped in/out
  keyboard: number; // 0..1 stepped in/out
  happy: boolean;
  cross: boolean;
  cheeks: boolean;
  dot: number; // thinking dot index, -1 hidden
  key: number; // writing key index, -1 hidden
  spark: number; // done sparkle phase 0..3, -1 hidden
  shadowX: number;
  shadowW: number;
}

export const REST: Record<PixelMascotStatus, Pose> = {
  idle: { bodyX: 5, bodyY: 9, eyeX: 4, eyeY: 5, eyeH: 2, armY: 6, cloud: 0, keyboard: 0, happy: false, cross: false, cheeks: false, dot: -1, key: -1, spark: -1, shadowX: 7, shadowW: 10 },
  thinking: { bodyX: 5, bodyY: 8, eyeX: 5, eyeY: 5, eyeH: 2, armY: 6, cloud: 1, keyboard: 0, happy: false, cross: false, cheeks: false, dot: 0, key: -1, spark: -1, shadowX: 7, shadowW: 10 },
  writing: { bodyX: 5, bodyY: 9, eyeX: 5, eyeY: 6, eyeH: 2, armY: 8, cloud: 0, keyboard: 1, happy: false, cross: false, cheeks: false, dot: -1, key: 0, spark: -1, shadowX: 7, shadowW: 10 },
  done: { bodyX: 5, bodyY: 9, eyeX: 4, eyeY: 5, eyeH: 2, armY: 5, cloud: 0, keyboard: 0, happy: true, cross: false, cheeks: true, dot: -1, key: -1, spark: 0, shadowX: 7, shadowW: 10 },
  error: { bodyX: 5, bodyY: 10, eyeX: 4, eyeY: 5, eyeH: 2, armY: 7, cloud: 0, keyboard: 0, happy: false, cross: true, cheeks: false, dot: -1, key: -1, spark: -1, shadowX: 6, shadowW: 12 },
};

const step = (v: number, target: number, by = 1) =>
  v < target ? Math.min(target, v + by) : Math.max(target, v - by);

/** Advance the current pose one 40ms step toward the status pose + overlays. */
export function advance(cur: Pose, status: PixelMascotStatus, t: number, since: number): Pose {
  const r = REST[status];
  const p: Pose = { ...cur };
  // Whole-pixel morph toward the resting pose (reverses from current frame).
  p.bodyX = step(p.bodyX, r.bodyX);
  p.eyeX = step(p.eyeX, r.eyeX);
  p.eyeY = step(p.eyeY, r.eyeY);
  p.armY = step(p.armY, r.armY);
  p.cloud = step(p.cloud, r.cloud, 0.34);
  p.keyboard = step(p.keyboard, r.keyboard, 0.34);
  p.happy = r.happy && p.cloud < 0.5;
  p.cross = r.cross;
  p.cheeks = r.cheeks;
  p.shadowX = step(p.shadowX, r.shadowX);
  p.shadowW = step(p.shadowW, r.shadowW);

  // Status overlays on the stepped clock.
  p.bodyY = r.bodyY;
  p.eyeH = 2;
  p.dot = -1; p.key = -1; p.spark = -1;
  if (status === "idle") {
    p.bodyY = Math.floor(t / 1000) % 2 === 0 ? 9 : 8; // 2s bob
    const cyc = t % 8000;
    if (cyc > 3200 && cyc < 3360) p.eyeH = 1; // blink
    if (cyc > 5200 && cyc < 6400) p.eyeX = 5; // glance
  } else if (status === "thinking") {
    p.dot = Math.floor((t % 1120) / 373);
  } else if (status === "writing") {
    const cyc = t % 1600;
    p.key = Math.floor(cyc / 200) % 8;
    p.eyeX = cyc < 1200 ? 4 + Math.floor(cyc / 400) : 4; // scan and return
    p.armY = 8 + (Math.floor(t / 200) % 2);
  } else if (status === "done") {
    // Jump: rise fast, hold 120ms, settle without rebound; then rest.
    if (since < 120) p.bodyY = 8;
    else if (since < 360) p.bodyY = 7;
    else if (since < 480) p.bodyY = 8;
    p.spark = since < 960 ? Math.floor(since / 240) : -1; // one burst, then rest
    p.armY = since < 720 ? 4 : 5;
  } else if (status === "error") {
    if (since < 320) p.bodyX = 5 + (Math.floor(since / 80) % 2 === 0 ? -1 : 1); // shake once
  }
  // Smooth the body one pixel per step toward the overlay height.
  p.bodyY = step(cur.bodyY, p.bodyY);
  return p;
}

export const samePose = (a: Pose, b: Pose) =>
  (Object.keys(a) as (keyof Pose)[]).every((k) => a[k] === b[k]);
