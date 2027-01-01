import type { GrainField } from "./field";

export interface Pointer {
  x: number;
  y: number;
  vx: number;
  vy: number;
  active: boolean;
}

const POINTER_RADIUS = 58;

export function grainPos(f: GrainField, i: number, clock: number, reduced: boolean): [number, number] {
  if (f.state[i]! === 1) return [f.fx[i]!, f.fy[i]!];
  if (reduced) return [f.hx[i]! + f.ox[i]!, f.hy[i]! + f.oy[i]!];
  const driftX = Math.sin(clock * 0.00045 * (1 + f.rate[i]! * 220) + f.phase[i]!) * 1.1;
  const driftY = Math.cos(clock * 0.00038 * (1 + f.rate[i]! * 260) + f.phase[i]! * 1.7) * 0.9;
  return [f.hx[i]! + f.ox[i]! + driftX, f.hy[i]! + f.oy[i]! + driftY];
}

/** Alpha for a grain; when `step` is set, also advances its physics once. */
export function grainAlpha(f: GrainField, i: number, now: number, dt: number, step: boolean, clock: number, reduced: boolean, pointer: Pointer) {
  const state = f.state[i]!;
  if (state === 2) return 0;
  const elapsed = f.waveStart > 0 ? now - f.waveStart : Infinity;
  if (state === 1) {
    if (elapsed < f.delay[i]!) return restAlpha(f, i, clock, reduced);
    if (step) {
      const drag = Math.pow(0.94, dt / 16.7);
      f.vx[i] = f.vx[i]! * (drag);
      f.vy[i] = f.vy[i]! * (drag);
      f.fx[i] = f.fx[i]! + (f.vx[i]! * dt);
      f.fy[i] = f.fy[i]! + (f.vy[i]! * dt);
    }
    const t = (elapsed - f.delay[i]!) / 520;
    if (t >= 1) {
      if (step) f.state[i] = 2;
      return 0;
    }
    return f.alpha[i]! * (1 - t) * (1 - t);
  }
  if (state === 3) {
    if (elapsed < f.delay[i]!) return 0;
    const t = Math.min(1, (elapsed - f.delay[i]!) / 340);
    if (step) {
      const ease = 1 - Math.pow(1 - t, 3);
      f.ox[i] = f.ox[i]! * (1 - ease * 0.35);
      f.oy[i] = f.oy[i]! * (1 - ease * 0.35);
      if (t >= 1) {
        f.state[i] = 0;
        f.ox[i] = 0;
        f.oy[i] = 0;
      }
    }
    return f.alpha[i]! * t;
  }
  if (step) stepSpring(f, i, dt, pointer);
  return restAlpha(f, i, clock, reduced);
}

function restAlpha(f: GrainField, i: number, clock: number, reduced: boolean) {
  if (reduced) return f.alpha[i]! * 0.85;
  return f.alpha[i]! * (0.58 + 0.42 * Math.sin(clock * f.rate[i]! + f.phase[i]!));
}

function stepSpring(f: GrainField, i: number, dt: number, p: Pointer) {
  if (p.active) {
    const dx = f.hx[i]! + f.ox[i]! - p.x;
    const dy = f.hy[i]! + f.oy[i]! - p.y;
    const dist = Math.hypot(dx, dy);
    if (dist < POINTER_RADIUS && dist > 0.01) {
      const fall = 1 - dist / POINTER_RADIUS;
      f.vx[i] = f.vx[i]! + ((dx / dist) * fall * 0.16 + p.vx * 0.0016 * fall);
      f.vy[i] = f.vy[i]! + ((dy / dist) * fall * 0.16 + p.vy * 0.0016 * fall);
    }
  }
  const k = 0.012 * (dt / 16.7);
  f.vx[i] = f.vx[i]! + (-f.ox[i]! * k);
  f.vy[i] = f.vy[i]! + (-f.oy[i]! * k);
  const damp = Math.pow(0.86, dt / 16.7);
  f.vx[i] = f.vx[i]! * (damp);
  f.vy[i] = f.vy[i]! * (damp);
  f.ox[i] = f.ox[i]! + (f.vx[i]! * (dt / 16.7));
  f.oy[i] = f.oy[i]! + (f.vy[i]! * (dt / 16.7));
}

export function stepVeil(f: GrainField, now: number): boolean {
  const anim = f.veilAnim;
  const veil = f.entry.veil;
  if (!anim || !veil) return false;
  const t = Math.min(1, (now - anim.start) / 680);
  const r = anim.from + (anim.to - anim.from) * (1 - Math.pow(1 - t, 3));
  const opening = anim.to > anim.from;
  const inner = Math.max(0, r * (opening ? 0.8 : 0.85));
  const mask =
    `radial-gradient(circle at ${anim.cx}px ${anim.cy}px, ` +
    `${opening ? "transparent" : "black"} ${inner}px, ` +
    `${opening ? "black" : "transparent"} ${r}px)`;
  veil.style.maskImage = mask;
  veil.style.webkitMaskImage = mask;
  if (t >= 1) {
    f.veilAnim = null;
    return true;
  }
  return false;
}
