export type CubeStatus = "idle" | "thinking" | "writing" | "done" | "error";

export interface CubePose {
  /** Quarter-turn heading in degrees; accumulates while thinking. */
  yaw: number;
  pitch: number;
  roll: number;
  /** Vertical float in viewBox units; negative rises. */
  lift: number;
  /** Horizontal shake offset in viewBox units (error). */
  shake: number;
  /** Painted-face offsets in face-local units (face spans -50..50). */
  eyeX: number;
  eyeY: number;
  eyeH: number;
  /** 0 = pill eyes, 1 = happy squint arcs. */
  squint: number;
  /** 0..1 worried brows. */
  brow: number;
  mouthW: number;
  /** Smile depth; negative is a frown. */
  mouthC: number;
  mouthY: number;
  /** 0..1 sparkle presence (done). */
  spark: number;
  /** 0..1 printed ground lines (writing). */
  lines: number;
  shadow: number;
}

const base: CubePose = {
  yaw: 0, pitch: 0, roll: 0, lift: 0, shake: 0,
  eyeX: 0, eyeY: -8.35, eyeH: 17, squint: 0, brow: 0,
  mouthW: 5.35, mouthC: 2.5, mouthY: 11.25,
  spark: 0, lines: 0, shadow: 0.85,
};

const sin = Math.sin;
const TAU = Math.PI * 2;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/** Deterministic blink: 170ms dips every ~3.7s, sometimes a double. */
function blink(t: number): number {
  const cycle = t % 3.7;
  const dip = (at: number) => {
    const d = Math.abs(cycle - at);
    return d < 0.085 ? 1 - d / 0.085 : 0;
  };
  return Math.max(dip(3.5), Math.floor(t / 3.7) % 3 === 2 ? dip(3.22) : 0);
}

export const easeInOut = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

/**
 * Pose for a status. `t` is the visible clock, `age` seconds since the
 * status began. Thinking yaw grows by quarter turns from `yawBase` so a
 * turn caught mid-flight keeps turning forward across status changes.
 */
export function poseFor(status: CubeStatus, t: number, age: number, reduced: boolean, yawBase: number): CubePose {
  const p: CubePose = { ...base, yaw: yawBase };
  if (reduced) {
    switch (status) {
      case "thinking": return { ...p, eyeX: 1.8, eyeY: -10.2, eyeH: 16.15, mouthW: 3.7, mouthC: 0.36, mouthY: 10.8, shadow: 0.9 };
      case "writing": return { ...p, pitch: 7, eyeY: -5.1, eyeH: 13.6, mouthW: 4, mouthC: 0.7, mouthY: 13.3, lines: 1, shadow: 1 };
      case "done": return { ...p, squint: 1, eyeH: 3, mouthW: 7, mouthC: 7.16, mouthY: 10.17, spark: 1, shadow: 0.92 };
      case "error": return { ...p, brow: 1, eyeY: -6.95, eyeH: 12.24, mouthW: 4.53, mouthC: -5.72, mouthY: 13.85, shadow: 1 };
      default: return p;
    }
  }
  switch (status) {
    case "idle": {
      p.yaw = yawBase + 2.4 * sin(TAU * t / 6.3) + 1.1 * sin(TAU * t / 2.9 + 1);
      p.pitch = 1.7 * sin(TAU * t / 4.7 + 0.6);
      p.roll = 1.9 * sin(TAU * t / 5.6 + 2);
      p.lift = -0.6 + 1.1 * sin(TAU * t / 3.4) + 0.4 * sin(TAU * t / 1.9 + 1);
      p.eyeX = 2.4 * sin(TAU * t / 4.3) + 1.1 * sin(TAU * t / 1.7 + 2);
      p.eyeY = -8.35 + 1.3 * sin(TAU * t / 3.1 + 1);
      p.eyeH = 17 * (1 - 0.94 * blink(t));
      p.shadow = 0.85 - 0.08 * sin(TAU * t / 3.4);
      return p;
    }
    case "thinking": {
      /* Hold 0.5s, quarter turn over 0.8s, repeat — seamless at 90 degrees. */
      const cycle = 1.3;
      const step = Math.floor(age / cycle);
      const phase = (age - step * cycle - 0.5) / 0.8;
      const turn = easeInOut(clamp01(phase));
      p.yaw = yawBase + 90 * (step + turn);
      const turning = phase > 0 && phase < 1 ? sin(Math.PI * phase) : 0;
      p.lift = -1.3 * turning + 0.3 * sin(TAU * t / 2.6);
      p.roll = 2.2 * turning;
      p.pitch = -1.5 * turning;
      p.eyeX = 1.8;
      p.eyeY = -10.2;
      p.eyeH = 16.15 * (1 - 0.9 * blink(t + 2.1));
      p.mouthW = 3.7; p.mouthC = 0.36; p.mouthY = 10.8;
      p.shadow = 0.9 - 0.12 * turning;
      return p;
    }
    case "writing": {
      /* Face tips down, eyes sweep, a nod once per four printed lines. */
      p.pitch = 7 + 1.6 * sin(TAU * age / 1.44);
      p.roll = 0.8 * sin(TAU * t / 2.6);
      p.lift = 0.5 + 0.3 * sin(TAU * age / 1.44 + 0.8);
      p.eyeX = 3.4 * sin(TAU * age / 1.44 - 0.6);
      p.eyeY = -5.1;
      p.eyeH = 13.6 * (1 - 0.9 * blink(t + 0.7));
      p.mouthW = 4; p.mouthC = 0.7; p.mouthY = 13.3;
      p.lines = clamp01(age / 0.36);
      p.shadow = 1;
      return p;
    }
    case "done": {
      const settle = clamp01(age / 0.55);
      const dip = age < 0.55 ? sin(Math.PI * settle) : 0;
      p.lift = 1.1 * dip - 0.7 * easeInOut(settle) + 0.35 * sin(TAU * t / 2.4);
      p.roll = -1.2 * easeInOut(settle) + 0.5 * sin(TAU * t / 2.4);
      p.squint = easeInOut(clamp01((age - 0.08) / 0.3));
      p.eyeH = 17 - 14 * p.squint;
      p.mouthW = 5.35 + 1.65 * p.squint;
      p.mouthC = 2.5 + 4.66 * p.squint;
      p.mouthY = 11.25 - 1.08 * p.squint;
      p.spark = easeInOut(clamp01((age - 0.15) / 0.4)) * (0.94 + 0.1 * sin(TAU * t / 1.8));
      p.shadow = 0.92;
      return p;
    }
    case "error": {
      const k = clamp01(age / 0.56);
      const envelope = (1 - k) * (1 - k);
      p.shake = age < 0.56 ? 2.4 * envelope * sin(TAU * 3.5 * k) : 0;
      p.roll = age < 0.56 ? 2.6 * envelope * sin(TAU * 3.5 * k + 0.5) : 0;
      p.lift = 0.7;
      p.pitch = 2;
      p.brow = easeInOut(clamp01(age / 0.18));
      p.eyeY = -6.95;
      p.eyeH = 12.24 * (1 - 0.9 * blink(t + 1.4));
      p.mouthW = 4.53; p.mouthC = -5.72; p.mouthY = 13.85;
      p.shadow = 1;
      return p;
    }
  }
}

export function blendPose(a: CubePose, b: CubePose, k: number): CubePose {
  const out = { ...a };
  (Object.keys(a) as (keyof CubePose)[]).forEach((key) => {
    out[key] = a[key] + (b[key] - a[key]) * k;
  });
  return out;
}
