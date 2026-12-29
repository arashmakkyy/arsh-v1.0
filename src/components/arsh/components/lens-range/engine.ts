/** Pure math for the lens range: snapping, magnetic detents and the fisheye. */

export const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Snap a value to the step grid counted from min. */
export function snapValue(value: number, min: number, step: number) {
  if (step <= 0) return value;
  return min + Math.round((value - min) / step) * step;
}

/**
 * Magnetic detent curve. Inside the magnet's reach the thumb lingers near
 * the preset: the visual offset follows a power curve, so it barely moves
 * at first and lets go at the edge.
 */
export function magnetOffset(distance: number, magnet: number) {
  if (magnet <= 0) return distance;
  const t = clamp(Math.abs(distance) / magnet, 0, 1);
  return Math.sign(distance) * magnet * Math.pow(t, 2.3);
}

/**
 * Fisheye displacement for one tick: a Gaussian-weighted offset from each
 * thumb spreads ticks near it and gathers them further out, never
 * reordering them. `strength` is 0 at rest, 1 while dragging.
 */
export function tickDisplacement(
  tickX: number,
  thumbX: readonly [number, number],
  strength: readonly [number, number],
) {
  let offset = 0;
  for (let i = 0; i < 2; i++) {
    const d = tickX - thumbX[i]!;
    const k = lerp(0.39, 0.92, strength[i]!);
    offset += k * d * Math.exp(-((d / 30) ** 2));
  }
  return offset;
}

/**
 * Fisheye swell for one tick: ticks near a thumb grow taller with a
 * narrower Gaussian than the displacement. The taller lens wins.
 */
export function tickSwell(
  tickX: number,
  thumbX: readonly [number, number],
  strength: readonly [number, number],
) {
  let swell = 1;
  for (let i = 0; i < 2; i++) {
    const d = tickX - thumbX[i]!;
    const amp = lerp(1.15, 2.12, strength[i]!);
    swell = Math.max(swell, 1 + amp * Math.exp(-((d / 22) ** 2)));
  }
  return swell;
}

/** One semi-implicit Euler spring step. Returns true while still moving. */
export function springStep(
  state: { x: number; v: number },
  target: number,
  stiffness: number,
  damping: number,
  dt: number,
) {
  const force = -stiffness * (state.x - target) - damping * state.v;
  state.v += force * dt;
  state.x += state.v * dt;
  if (Math.abs(state.x - target) < 0.01 && Math.abs(state.v) < 0.05) {
    state.x = target;
    state.v = 0;
    return false;
  }
  return true;
}
