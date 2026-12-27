export type MascotStatus = "idle" | "listening" | "thinking" | "writing" | "done" | "error";

export interface Pose {
  bodyY: number; rot: number; sx: number; sy: number;
  eyeX: number; eyeY: number; eyeScale: number; eyeSquash: number;
  squint: number; brow: number; browY: number;
  dotX: number; dotY: number; dotR: number; dotBack: number; dotFront: number; glint: number;
  sparkle: number; sparkleRot: number; sparkle2: number; sparkle2Rot: number;
  line: number; lineOpacity: number; ground: number;
}

const base: Pose = {
  bodyY: 0, rot: 0, sx: 1, sy: 1,
  eyeX: 0, eyeY: 60, eyeScale: 1, eyeSquash: 1,
  squint: 0, brow: 0, browY: 3,
  dotX: 94, dotY: 24, dotR: 4.5, dotBack: 0, dotFront: 1, glint: 0,
  sparkle: 0, sparkleRot: 0, sparkle2: 0, sparkle2Rot: 0,
  line: 0, lineOpacity: 0, ground: 1,
};

const sin = Math.sin;
const TAU = Math.PI * 2;

/** Deterministic blink: 160ms dips every ~3.7s, sometimes a double. */
function blink(t: number): number {
  const cycle = t % 3.7;
  const dip = (at: number) => {
    const d = Math.abs(cycle - at);
    return d < 0.08 ? 1 - d / 0.08 : 0;
  };
  return Math.max(dip(3.55), Math.floor(t / 3.7) % 3 === 2 ? dip(3.28) : 0);
}

export function poseFor(status: MascotStatus, t: number, age: number, reduced: boolean): Pose {
  const p: Pose = { ...base };
  if (reduced) {
    switch (status) {
      case "listening": return { ...p, eyeScale: 1.16, eyeSquash: 0.55, dotX: 91, dotY: 20, dotR: 5.1, sx: 1.03, sy: 1.05, bodyY: -1.5 };
      case "thinking": return { ...p, eyeX: -3, eyeY: 53.8, rot: 2.5, dotX: 60, dotY: 16, dotR: 4, dotBack: 1, dotFront: 0 };
      case "writing": return { ...p, eyeX: -2, eyeY: 64.5, line: 24, lineOpacity: 1, dotX: 60, dotY: 115 };
      case "done": return { ...p, squint: 1, eyeSquash: 0.06, eyeY: 58.5, dotR: 0, dotFront: 0, sparkle: 1, sparkle2: 0.5, bodyY: -2 };
      case "error": return { ...p, brow: 1, browY: 1, eyeScale: 0.86, eyeY: 62.5, dotX: 93, dotY: 32, dotR: 3.83, dotFront: 0.55 };
      default: return p;
    }
  }
  switch (status) {
    case "idle": {
      p.bodyY = -1.2 + 1.1 * sin(TAU * t / 3.4) + 0.5 * sin(TAU * t / 1.7 + 1);
      p.sy = 1 + 0.018 * sin(TAU * t / 3.4 + 0.6);
      p.sx = 1 - 0.01 * sin(TAU * t / 3.4 + 0.6);
      p.rot = 0.7 * sin(TAU * t / 5.1);
      p.eyeX = 2.6 * sin(TAU * t / 4.3) + 1.2 * sin(TAU * t / 1.9 + 2);
      p.eyeY = 59 + 1.6 * sin(TAU * t / 3.1 + 1);
      p.eyeSquash = 1 - 0.94 * blink(t);
      p.dotX = 94 + 1.6 * sin(TAU * t / 2.9 + 0.5);
      p.dotY = 24 + 2.4 * sin(TAU * t / 2.3);
      p.ground = 1 - 0.04 * sin(TAU * t / 3.4);
      return p;
    }
    case "listening": {
      p.bodyY = -1.4 + 0.5 * sin(TAU * t / 1.6);
      p.sx = 1.03; p.sy = 1.05 + 0.012 * sin(TAU * t / 1.6);
      p.rot = 0.6 * sin(TAU * t / 2.2);
      p.eyeScale = 1.16;
      p.eyeY = 60.4 + 0.4 * sin(TAU * t / 1.6);
      p.eyeSquash = 0.55 * (1 - 0.9 * blink(t + 1.3));
      p.dotX = 91; p.dotY = 20;
      p.dotR = 4.9 + 0.65 * sin(TAU * t / 0.9) + 0.3 * sin(TAU * t / 0.37);
      return p;
    }
    case "thinking": {
      p.bodyY = -0.4 + 0.7 * sin(TAU * t / 2.8);
      p.rot = 2.4 + 1.1 * sin(TAU * t / 2.8 + 0.4);
      p.sx = 1.01; p.sy = 0.99;
      p.eyeX = -3.4 + 0.8 * sin(TAU * t / 2.8);
      p.eyeY = 53.8;
      p.eyeSquash = 1 - 0.9 * blink(t + 2.1);
      const a = TAU * t / 2.8 - Math.PI / 2;
      p.dotX = 60 + 38 * Math.cos(a);
      p.dotY = 40 + 24 * sin(a);
      p.dotR = 3.9 + 0.7 * sin(a);
      const front = sin(a) > 0.15 ? 1 : sin(a) < -0.15 ? 0 : (sin(a) + 0.15) / 0.3;
      p.dotFront = front;
      p.dotBack = 1 - front;
      p.glint = front * Math.max(0, sin(a)) * 0.85;
      return p;
    }
    case "writing": {
      const cycle = (t % 2.6) / 2.6;
      const write = cycle < 0.72 ? cycle / 0.72 : 1;
      const eased = write * write * (3 - 2 * write);
      const lift = cycle >= 0.72 && cycle < 0.86 ? (cycle - 0.72) / 0.14 : cycle >= 0.86 ? 1 - (cycle - 0.86) / 0.14 : 0;
      p.bodyY = 0.8 + 0.4 * sin(TAU * t / 1.3);
      p.rot = -1 + 0.5 * sin(TAU * t / 2.6);
      p.sx = 1.01; p.sy = 0.99;
      p.eyeX = -5 + 9 * eased;
      p.eyeY = 64.5;
      p.eyeSquash = 1 - 0.9 * blink(t + 0.7);
      p.line = 48 * eased;
      p.lineOpacity = cycle >= 0.86 ? Math.max(0, 1 - (cycle - 0.86) / 0.1) : Math.min(1, cycle / 0.05 + 0.2);
      p.dotX = 36 + 48 * eased - 48 * Math.max(0, (cycle - 0.86) / 0.14) * (cycle >= 0.86 ? 1 : 0);
      p.dotY = 115 - 7 * sin(Math.PI * Math.min(1, lift)) + (cycle < 0.72 ? 0.7 * sin(TAU * t / 0.45) : 0);
      p.ground = 1.02;
      return p;
    }
    case "done": {
      p.bodyY = -2.2 + 0.6 * sin(TAU * t / 2.4);
      p.rot = -0.7 + 0.5 * sin(TAU * t / 2.4);
      p.sx = 0.99; p.sy = 1.03;
      p.squint = 1;
      p.eyeSquash = 0.06;
      p.eyeY = 58.5;
      p.eyeScale = 1.04;
      p.dotX = 95; p.dotY = 23; p.dotR = 0; p.dotFront = 0;
      p.sparkle = 0.95 + 0.14 * sin(TAU * t / 1.8);
      p.sparkleRot = -10 + 9 * sin(TAU * t / 2.6);
      p.sparkle2 = 0.48 + 0.1 * sin(TAU * t / 1.5 + 1.4);
      p.sparkle2Rot = 14 + 11 * sin(TAU * t / 2.1 + 0.8);
      p.ground = 0.95;
      return p;
    }
    case "error": {
      const shake = age < 0.9 ? Math.exp(-age * 4.2) * sin(age * 42) : 0;
      p.bodyY = 1.3;
      p.rot = 2.6 * shake;
      p.sx = 1.01; p.sy = 0.98;
      p.eyeScale = 0.86;
      p.eyeY = 62.5;
      p.eyeX = 2.4 * shake;
      p.brow = 1; p.browY = 1;
      p.dotX = 93; p.dotY = 32; p.dotR = 3.83; p.dotFront = 0.55;
      p.ground = 1.04;
      return p;
    }
  }
}

export function blendPose(a: Pose, b: Pose, k: number): Pose {
  const out = { ...a };
  (Object.keys(a) as (keyof Pose)[]).forEach((key) => {
    out[key] = a[key] + (b[key] - a[key]) * k;
  });
  return out;
}

export const easeInOut = (k: number) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
