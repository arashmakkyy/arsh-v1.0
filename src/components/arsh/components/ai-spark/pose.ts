import type { AiSparkStatus } from "./labels";

/** Per-ray pose: length/width multipliers and opacity for the 8 rays. */
export interface Pose {
  len: number[];
  wid: number[];
  opa: number[];
  core: number;
  scale: number;
  shakeX: number;
  particles: number;
}

export const restPose = (): Pose => ({
  len: Array(8).fill(1),
  wid: Array(8).fill(1),
  opa: Array.from({ length: 8 }, (_, i) => (i % 2 === 0 ? 1 : 0.38)),
  core: 1,
  scale: 1,
  shakeX: 0,
  particles: 0,
});

const TAU = Math.PI * 2;
const pulse = (phase: number, width: number) => {
  const d = Math.min(Math.abs(phase), 1 - Math.abs(phase));
  return Math.exp(-(d * d) / (2 * width * width));
};

/**
 * Periodic pose for a status at time t (seconds, already speed-scaled).
 * gestureT is seconds since entering done/error (Infinity otherwise).
 */
export function poseFor(status: AiSparkStatus, t: number, twinkle: boolean, gestureT: number): Pose {
  const p = restPose();
  if (status === "idle") {
    if (twinkle) {
      p.scale = 1 + 0.03 * Math.sin((TAU * t) / 6.4);
      for (let j = 0; j < 4; j++) {
        const reach = Math.max(0, Math.sin((TAU * t) / 6.4 - (j * Math.PI) / 2));
        p.len[j * 2 + 1] = 1 + 0.22 * reach * reach;
        p.opa[j * 2 + 1] = 0.38 + 0.3 * reach;
      }
      p.core = 1 + 0.08 * Math.sin((TAU * t) / 6.4 + 1);
    }
  } else if (status === "thinking") {
    for (let i = 0; i < 8; i++) {
      const crest = 0.5 + 0.5 * Math.cos(TAU * (t / 1.9 - i / 8));
      const amp = i % 2 === 0 ? 0.16 : 0.3;
      p.len[i] = 1 - amp / 2 + amp * crest * crest;
      if (i % 2 === 1) p.opa[i] = 0.3 + 0.35 * crest;
    }
    p.core = 1 + 0.1 * Math.sin((TAU * t) / 1.9);
  } else if (status === "generating") {
    const beat = (offset: number) => {
      const ph = ((t / 1.04 - offset) % 1 + 1) % 1;
      return pulse(ph, 0.055) + 0.62 * pulse(ph - 0.24, 0.07);
    };
    for (let i = 0; i < 8; i++) {
      const primary = i % 2 === 0;
      const b = beat(primary ? (i / 2) * 0.055 : ((i - 1) / 2) * 0.055 + 0.16);
      p.len[i] = 1 + (primary ? 0.2 : 0.3) * b;
      p.wid[i] = 1 + 0.12 * b;
      if (!primary) p.opa[i] = 0.38 + 0.4 * Math.min(1, b);
    }
    p.core = 1 + 0.22 * beat(0);
    p.scale = 1 + 0.025 * beat(0);
    p.particles = 1;
  } else if (status === "done") {
    if (gestureT < 0.68) {
      const gather = gestureT < 0.17
        ? 1 - 0.45 * (1 - Math.pow(1 - gestureT / 0.17, 3))
        : 0.55 + 0.45 * (1 - Math.pow(1 - (gestureT - 0.17) / 0.51, 3));
      p.len = p.len.map((v, i) => v * (i % 2 === 0 ? gather : 0.4 + 0.6 * gather));
      p.core = 1 + 0.5 * (1 - gather);
    }
  } else {
    for (let i = 0; i < 8; i++) {
      p.len[i] = i % 2 === 0 ? 0.8 : 0.72;
      if (i % 2 === 1) p.opa[i] = 0.2;
    }
    p.core = 0.85;
    if (gestureT < 0.46) {
      const k = gestureT / 0.46;
      p.shakeX = 3.2 * Math.sin(k * Math.PI * 5) * (1 - k) * (1 - k);
    }
  }
  return p;
}

export function blendPose(from: Pose, to: Pose, k: number): Pose {
  const mix = (a: number[], b: number[]) => a.map((v, i) => v + ((b[i] ?? v) - v) * k);
  const one = (a: number, b: number) => a + (b - a) * k;
  return {
    len: mix(from.len, to.len), wid: mix(from.wid, to.wid), opa: mix(from.opa, to.opa),
    core: one(from.core, to.core), scale: one(from.scale, to.scale),
    shakeX: one(from.shakeX, to.shakeX), particles: one(from.particles, to.particles),
  };
}

/** Tapered ray path pointing up in a 100-unit viewBox centred on 0,0. */
export function rayPath(primary: boolean, len: number, wid: number): string {
  const baseY = primary ? -14.2 : -22.6;
  const tipY = (primary ? -44.2 : -36.3) * len;
  const baseHalf = (primary ? 5.56 : 3.66) * wid;
  const tipHalf = (primary ? 1.79 : 1.38) * wid;
  const baseR = (primary ? 5.6 : 3.71) * wid;
  const tipR = (primary ? 1.8 : 1.4) * wid;
  const f = (n: number) => n.toFixed(2);
  return `M${f(baseHalf)} ${f(baseY)}L${f(tipHalf)} ${f(tipY)}A${f(tipR)} ${f(tipR)} 0 0 0 ${f(-tipHalf)} ${f(tipY)}L${f(-baseHalf)} ${f(baseY)}A${f(baseR)} ${f(baseR)} 0 1 0 ${f(baseHalf)} ${f(baseY)}Z`;
}
