export type GhostStatus = "idle" | "listening" | "thinking" | "writing" | "done" | "error";

export interface Pose {
  bodyY: number; rot: number; sx: number; sy: number; opacity: number;
  flare: number; hemAmp: number; hemY: number;
  eyeX: number; eyeY: number; eyeW: number; eyeH: number;
  squint: number; droop: number;
  swirl: number; swirlRot: number; swirlDash: number;
  sparkle: number; sparkleRot: number; sparkle2: number; sparkle2Rot: number;
  line: number; lineOpacity: number; penX: number; penY: number; penOpacity: number;
  ground: number; groundOpacity: number;
}

const base: Pose = {
  bodyY: 0, rot: 0, sx: 1, sy: 1, opacity: 1,
  flare: 3.4, hemAmp: 2.1, hemY: 88.6,
  eyeX: 0, eyeY: 0, eyeW: 7.4, eyeH: 14.1,
  squint: 0, droop: 0,
  swirl: 0, swirlRot: 0, swirlDash: 0,
  sparkle: 0, sparkleRot: 0, sparkle2: 0, sparkle2Rot: 0,
  line: 0, lineOpacity: 0, penX: 77, penY: 106.6, penOpacity: 0,
  ground: 1, groundOpacity: 0.82,
};

const sin = Math.sin;
const TAU = Math.PI * 2;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

function blink(t: number): number {
  const cycle = t % 3.9;
  const dip = (at: number) => {
    const d = Math.abs(cycle - at);
    return d < 0.085 ? 1 - d / 0.085 : 0;
  };
  return Math.max(dip(3.72), Math.floor(t / 3.9) % 3 === 2 ? dip(3.44) : 0);
}

/** Handwriting wave fitted from the reference line (amplitude/period in units). */
export const waveY = (x: number) => 106.99 - 1.49 * sin((TAU * (x - 77)) / 5.71);

/** Writing cycle: three words drawn, pen lifts between, then erases back. */
function writingCycle(t: number) {
  const cycle = (t % 3.1) / 3.1;
  // word1 0-0.22 (77->85.7), lift, word2 0.28-0.46 (88->96.1), lift,
  // word3 0.52-0.68 (98.5->106), hold, erase 0.82-0.97
  let x = 77; let line = 0; let lift = 0; let opacity = 1;
  if (cycle < 0.22) { const k = cycle / 0.22; x = 77 + 8.7 * k; line = 0.36 * k; }
  else if (cycle < 0.28) { const k = (cycle - 0.22) / 0.06; x = 85.7 + 2.32 * k; line = 0.36; lift = sin(Math.PI * k); }
  else if (cycle < 0.46) { const k = (cycle - 0.28) / 0.18; x = 88.02 + 8.12 * k; line = 0.36 + 0.33 * k; }
  else if (cycle < 0.52) { const k = (cycle - 0.46) / 0.06; x = 96.14 + 2.32 * k; line = 0.69; lift = sin(Math.PI * k); }
  else if (cycle < 0.68) { const k = (cycle - 0.52) / 0.16; x = 98.46 + 7.54 * k; line = 0.69 + 0.31 * k; }
  else if (cycle < 0.82) { x = 106; line = 1; }
  else if (cycle < 0.97) { const k = (cycle - 0.82) / 0.15; x = 106 - 29 * k; line = 1 - k; lift = sin(Math.PI * Math.min(1, k * 1.4)); opacity = 1 - k * 0.4; }
  else { x = 77; line = 0; opacity = 0; }
  return { x, line, lift, opacity };
}

export function poseFor(status: GhostStatus, t: number, age: number, reduced: boolean): Pose {
  const p: Pose = { ...base };
  if (reduced) {
    switch (status) {
      case "listening": return { ...p, bodyY: -1.6, sx: 1.03, sy: 1.04, rot: -1.6, eyeW: 8.6, eyeH: 15.6, flare: 3.8 };
      case "thinking": return { ...p, bodyY: -3, rot: 2.2, opacity: 0.58, eyeX: 2.4, eyeY: -3.4, swirl: 1, swirlDash: 0.55, swirlRot: 40, ground: 0.92, groundOpacity: 0.62 };
      case "writing": { return { ...p, bodyY: 0.6, rot: 2.4, eyeX: 2.9, eyeY: 3.2, line: 1, lineOpacity: 1, penX: 106, penY: waveY(106), penOpacity: 1, flare: 3.1, hemAmp: 1.7 }; }
      case "done": return { ...p, bodyY: -2.4, rot: -1.4, sx: 1.01, sy: 1.02, squint: 1, eyeW: 8.3, eyeH: 14, eyeY: 2.1, sparkle: 6.2, sparkle2: 3.3, flare: 3.6 };
      case "error": return { ...p, bodyY: 3.6, droop: 1, eyeW: 7.1, eyeH: 8.6, eyeY: 3.4, flare: 0.7, hemAmp: 0.55, hemY: 90.4, ground: 1.04, groundOpacity: 0.9 };
      default: return p;
    }
  }
  switch (status) {
    case "idle": {
      p.bodyY = -1.6 + 1.5 * sin(TAU * t / 3.6) + 0.4 * sin(TAU * t / 1.8 + 1);
      p.sy = 1 + 0.014 * sin(TAU * t / 3.6 + 0.7);
      p.sx = 1 - 0.008 * sin(TAU * t / 3.6 + 0.7);
      p.rot = 0.8 * sin(TAU * t / 5.4);
      p.eyeX = 2.2 * sin(TAU * t / 4.6) + 0.9 * sin(TAU * t / 2.1 + 2);
      p.eyeY = 0.9 * sin(TAU * t / 3.3 + 1);
      p.eyeH = 14.1 * (1 - 0.93 * blink(t));
      p.flare = 3.4 + 0.5 * sin(TAU * t / 3.6 + 2.2);
      p.hemAmp = 2.1 + 0.35 * sin(TAU * t / 2.7);
      p.ground = 1 - 0.05 * sin(TAU * t / 3.6);
      p.groundOpacity = 0.8 - 0.08 * sin(TAU * t / 3.6);
      return p;
    }
    case "listening": {
      p.bodyY = -2 + 0.7 * sin(TAU * t / 1.9);
      p.sx = 1.035; p.sy = 1.045 + 0.01 * sin(TAU * t / 1.9);
      p.rot = -1.8 + 0.7 * sin(TAU * t / 2.6);
      p.eyeW = 8.6; p.eyeH = 15.8 * (1 - 0.92 * blink(t + 1.2));
      p.eyeY = -0.4 + 0.3 * sin(TAU * t / 1.9);
      p.flare = 3.9 + 0.4 * sin(TAU * t / 1.9 + 2);
      p.hemAmp = 2.3;
      p.ground = 0.96; p.groundOpacity = 0.72;
      return p;
    }
    case "thinking": {
      p.bodyY = -3.4 + 1.1 * sin(TAU * t / 3.1);
      p.rot = 2.3 + 1.2 * sin(TAU * t / 3.1 + 0.4);
      p.opacity = 0.58 + 0.07 * sin(TAU * t / 2.2);
      p.eyeX = 2.6 + 0.7 * sin(TAU * t / 3.1);
      p.eyeY = -3.6;
      p.eyeH = 13.4 * (1 - 0.9 * blink(t + 2));
      p.flare = 3 + 0.6 * sin(TAU * t / 3.1 + 2.4);
      p.hemAmp = 2.5;
      const cyc = (age % 2.4) / 2.4;
      p.swirl = clamp01(cyc / 0.12) * clamp01((1 - cyc) / 0.12);
      p.swirlDash = cyc < 0.5 ? (cyc / 0.5) * 0.92 : 0.92 * (1 - (cyc - 0.5) / 0.5);
      p.swirlRot = t * 150;
      p.ground = 0.9; p.groundOpacity = 0.58;
      return p;
    }
    case "writing": {
      const w = writingCycle(age);
      p.bodyY = 0.4 + 0.5 * sin(TAU * t / 1.55);
      p.rot = 2.6 + 0.6 * sin(TAU * t / 3.1);
      p.sx = 1.01; p.sy = 0.995;
      p.eyeX = -0.6 + (w.x - 77) * 0.12;
      p.eyeY = 3.4;
      p.eyeH = 13.2 * (1 - 0.9 * blink(t + 0.6));
      p.flare = 3.1; p.hemAmp = 1.7;
      p.line = w.line; p.lineOpacity = w.opacity;
      p.penX = w.x; p.penY = waveY(w.x) - w.lift * 3.4;
      p.penOpacity = clamp01(w.opacity + 0.2);
      p.ground = 1.01; p.groundOpacity = 0.84;
      return p;
    }
    case "done": {
      const grow = clamp01(age / 0.32);
      const ease = 1 - (1 - grow) * (1 - grow);
      p.bodyY = -2.6 + 0.7 * sin(TAU * t / 2.6);
      p.rot = -1.6 + 0.6 * sin(TAU * t / 2.6 + 0.5);
      p.sx = 1.01; p.sy = 1.025;
      p.squint = 1; p.eyeW = 8.3; p.eyeH = 14; p.eyeY = 2.1;
      p.sparkle = 6.2 * ease * (1 + 0.09 * sin(TAU * t / 1.7));
      p.sparkleRot = -90 * (1 - ease) + 9 * sin(TAU * t / 2.4);
      p.sparkle2 = 3.3 * ease * (1 + 0.12 * sin(TAU * t / 1.4 + 1.3));
      p.sparkle2Rot = -90 * (1 - ease) + 12 * sin(TAU * t / 2 + 0.8);
      p.flare = 3.7; p.hemAmp = 2.3;
      p.ground = 0.94; p.groundOpacity = 0.7;
      return p;
    }
    case "error": {
      const wob = Math.exp(-age * 2.6) * Math.min(1, age * 6);
      p.bodyY = 3.8 + 0.3 * sin(TAU * t / 4);
      p.rot = 5.5 * wob * sin(TAU * age / 0.55);
      p.sx = 1 + 0.02 * wob * sin(TAU * age / 0.55 + 1.2);
      p.sy = 0.985;
      p.droop = 1; p.eyeW = 7.1; p.eyeH = 8.6; p.eyeY = 3.6;
      p.flare = 0.7; p.hemAmp = 0.55; p.hemY = 90.4;
      p.ground = 1.05; p.groundOpacity = 0.9;
      return p;
    }
  }
}

export function blendPose(a: Pose, b: Pose, k: number): Pose {
  const out = { ...a };
  (Object.keys(b) as (keyof Pose)[]).forEach((key) => {
    out[key] = a[key] + (b[key] - a[key]) * k;
  });
  return out;
}

export const easeInOut = (k: number) => (k < 0.5 ? 2 * k * k : 1 - ((-2 * k + 2) ** 2) / 2);

/** Sheet outline: dome, flaring sides, rippling hem (two traveling sines). */
export function bodyPath(flare: number, hemAmp: number, hemY: number, phase: number, stretch: number): string {
  const rx = 88 + flare;
  const lx = 32 - flare;
  const pts: [number, number][] = [];
  const n = 26;
  for (let i = 0; i <= n; i++) {
    const x = rx - ((rx - lx) * i) / n;
    const u = (x - lx) / (rx - lx);
    const y = hemY
      + hemAmp * sin(u * TAU * 2.6 - phase)
      + hemAmp * 0.45 * sin(u * TAU * 5.2 - phase * 1.7 + 1.3)
      + stretch * sin(Math.PI * u);
    pts.push([x, y]);
  }
  let d = `M32 46C32 30.54 44.54 18 60 18C75.46 18 88 30.54 88 46C88 61 ${rx.toFixed(2)} ${(hemY - 16).toFixed(2)} ${rx.toFixed(2)} ${(pts[0]?.[1] ?? hemY).toFixed(2)}`;
  for (let i = 1; i < pts.length; i++) {
    const [x, y] = pts[i] as [number, number];
    const [px, py] = pts[i - 1] as [number, number];
    const mx = ((x + px) / 2).toFixed(2);
    const my = ((y + py) / 2).toFixed(2);
    d += `Q${px.toFixed(2)} ${py.toFixed(2)} ${mx} ${my}`;
  }
  const last = pts[pts.length - 1] as [number, number];
  d += `L${last[0].toFixed(2)} ${last[1].toFixed(2)}C${lx.toFixed(2)} ${(hemY - 16).toFixed(2)} 32 61 32 46Z`;
  return d;
}

/** Eye shape: pill that curls into a tall happy crescent (squint) or droops (error). */
export function eyePath(cx: number, cy: number, w: number, h: number, squint: number, droop: number, side: 1 | -1): string {
  const hw = w / 2;
  // Squint raises the arc and pulls the lower edge up into a crescent:
  // at squint 1 (w 8.3, h 14) the apex sits 6.5 above the baseline and the
  // inner curve 2.4 above it, matching the measured reference eye.
  const top = h * (0.58 + squint * 0.035);
  const bottom = h * 0.42 * (1 - squint * 0.92) - squint * h * 0.26;
  const innerDy = droop * 2.6;
  const outerDy = -droop * 0.6;
  const ix = cx - side * hw;
  const ox = cx + side * hw;
  return `M${ix.toFixed(2)} ${(cy + innerDy).toFixed(2)}C${ix.toFixed(2)} ${(cy - top + innerDy).toFixed(2)} ${ox.toFixed(2)} ${(cy - top + outerDy).toFixed(2)} ${ox.toFixed(2)} ${(cy + outerDy).toFixed(2)}C${ox.toFixed(2)} ${(cy + bottom + outerDy).toFixed(2)} ${ix.toFixed(2)} ${(cy + bottom + innerDy).toFixed(2)} ${ix.toFixed(2)} ${(cy + innerDy).toFixed(2)}Z`;
}

/** Spiral swirl path (unit-ish, centered on origin, outer radius ~6.2). */
export const SWIRL_PATH = (() => {
  let d = "";
  const turns = 1.65;
  const steps = 42;
  for (let i = 0; i <= steps; i++) {
    const k = i / steps;
    const a = -Math.PI / 2 + k * turns * TAU;
    const r = 6.2 * (1 - k * 0.78);
    d += `${i === 0 ? "M" : "L"}${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`;
  }
  return d;
})();

/** Wavy writing line, three words with gaps, drawn by dash offset. */
export const LINE_PATH = (() => {
  const word = (x0: number, x1: number) => {
    let d = "";
    const steps = 16;
    for (let i = 0; i <= steps; i++) {
      const x = x0 + ((x1 - x0) * i) / steps;
      d += `${i === 0 ? "M" : "L"}${x.toFixed(2)} ${waveY(x).toFixed(2)}`;
    }
    return d;
  };
  return `${word(77, 85.7)}${word(88.02, 96.14)}${word(98.46, 106)}`;
})();
