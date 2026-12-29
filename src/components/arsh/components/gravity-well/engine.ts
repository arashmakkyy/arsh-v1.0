/**
 * Gravity-well field engine: a critically damped well spring, one
 * underdamped spring per tile, and expanding shockwave pulses.
 * Pure math — the component owns DOM writes.
 */

export interface TileState {
  x: number;
  y: number;
  scale: number;
  opacity: number;
  vx: number;
  vy: number;
  vScale: number;
  vOpacity: number;
  ring: number;
  z: number;
}

export interface Pulse {
  x: number;
  y: number;
  start: number;
}

export interface WellState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  depth: number;
  vDepth: number;
  targetX: number;
  targetY: number;
  targetDepth: number;
  active: boolean;
}

export const createTile = (): TileState => ({
  x: 0, y: 0, scale: 1, opacity: 1,
  vx: 0, vy: 0, vScale: 0, vOpacity: 0, ring: 0, z: 1,
});

export const createWell = (): WellState => ({
  x: 0, y: 0, vx: 0, vy: 0, depth: 0, vDepth: 0,
  targetX: 0, targetY: 0, targetDepth: 0, active: false,
});

/** Critically damped spring step toward a target. */
function spring(pos: number, vel: number, target: number, stiffness: number, damping: number, dt: number) {
  const accel = stiffness * (target - pos) - damping * vel;
  const nextVel = vel + accel * dt;
  return { pos: pos + nextVel * dt, vel: nextVel };
}

export interface FieldOptions {
  radius: number;
  strength: number;
}

/**
 * Advance the well and every tile by dt seconds. Tile centers are in grid
 * px coordinates. Returns true while anything is still moving.
 */
export function stepField(
  well: WellState,
  tiles: TileState[],
  centers: { x: number; y: number }[],
  pulses: Pulse[],
  now: number,
  dt: number,
  { radius, strength }: FieldOptions,
): boolean {
  // Well follows the pointer on a critically damped spring.
  const wellK = 190;
  const wellC = 2 * Math.sqrt(wellK);
  if (!well.active && well.depth < 0.001) {
    well.x = well.targetX;
    well.y = well.targetY;
    well.vx = 0;
    well.vy = 0;
  } else {
    const sx = spring(well.x, well.vx, well.targetX, wellK, wellC, dt);
    const sy = spring(well.y, well.vy, well.targetY, wellK, wellC, dt);
    well.x = sx.pos; well.vx = sx.vel;
    well.y = sy.pos; well.vy = sy.vel;
  }
  const sd = spring(well.depth, well.vDepth, well.targetDepth, 150, 2 * Math.sqrt(150), dt);
  well.depth = sd.pos;
  well.vDepth = sd.vel;

  const tileK = 150;
  const tileC = 15; // underdamped: fast moves leave a jelly wake
  let moving = Math.abs(well.vx) + Math.abs(well.vy) + Math.abs(well.vDepth) > 0.4
    || Math.abs(well.depth - well.targetDepth) > 0.002
    || pulses.length > 0;

  for (let i = 0; i < tiles.length; i++) {
    const tile = tiles[i];
    const center = centers[i];
    if (!tile || !center) continue;
    const dx = well.x - center.x;
    const dy = well.y - center.y;
    const dist = Math.hypot(dx, dy);
    // Gaussian falloff: deep at the well, gone by ~1.6x radius.
    const fall = well.depth * strength * Math.exp(-((dist / radius) ** 2) * 1.55);
    let targetX = dist > 0.01 ? (dx / dist) * fall * 17 : 0;
    let targetY = dist > 0.01 ? (dy / dist) * fall * 17 : 0;
    let targetScale = 1 - 0.56 * Math.min(fall, 1.15);
    const targetOpacity = 1 - 0.34 * Math.min(fall, 1);
    tile.z = 60 - Math.round(Math.min(fall, 1) * 50);

    // Shockwaves: a ring travelling at 900 px/s bumps each tile once.
    let ring = 0;
    for (const pulse of pulses) {
      const age = (now - pulse.start) / 1000;
      const front = age * 900;
      const pdx = center.x - pulse.x;
      const pdy = center.y - pulse.y;
      const pDist = Math.hypot(pdx, pdy);
      const band = Math.exp(-(((pDist - front) / 56) ** 2));
      const decay = Math.exp(-age * 0.85);
      const bump = band * decay;
      // The accent ring flashes as the front passes, then fades slowly.
      const sincePass = age - pDist / 900;
      if (sincePass > 0) ring = Math.max(ring, Math.exp(-sincePass * 2.1));
      if (bump > 0.003) {
        targetScale += 0.16 * bump;
        if (pDist > 0.01) {
          targetX += (pdx / pDist) * 9 * bump;
          targetY += (pdy / pDist) * 9 * bump;
        }
      }
    }
    tile.ring = ring;

    const sx = spring(tile.x, tile.vx, targetX, tileK, tileC, dt);
    const sy = spring(tile.y, tile.vy, targetY, tileK, tileC, dt);
    const ss = spring(tile.scale, tile.vScale, targetScale, tileK, tileC, dt);
    const so = spring(tile.opacity, tile.vOpacity, targetOpacity, tileK, tileC, dt);
    tile.x = sx.pos; tile.vx = sx.vel;
    tile.y = sy.pos; tile.vy = sy.vel;
    tile.scale = ss.pos; tile.vScale = ss.vel;
    tile.opacity = so.pos; tile.vOpacity = so.vel;

    if (
      Math.abs(tile.vx) + Math.abs(tile.vy) > 0.6
      || Math.abs(tile.vScale) > 0.004
      || Math.abs(tile.x - targetX) + Math.abs(tile.y - targetY) > 0.08
      || Math.abs(tile.scale - targetScale) > 0.002
    ) moving = true;
  }
  return moving;
}

/** Drop pulses whose front has left the grid. */
export function prunePulses(pulses: Pulse[], now: number, diagonal: number): Pulse[] {
  return pulses.filter((p) => ((now - p.start) / 1000) * 900 < diagonal + 160);
}
