/**
 * Dot-matrix pattern math: per-variant intensity fields over the 5x5 grid,
 * the order dots fill in as progress arrives, and the resolved glyphs.
 * Coordinates are cell units with the center dot at (2, 2); time is seconds.
 */

export type DotMatrixVariant = "wave" | "ripple" | "orbit" | "bars" | "spin";

/** Earlier spec names kept as aliases of the shipped patterns. */
export type DotMatrixVariantAlias = "spiral" | "rain" | "snake" | "scan";

export const GRID = 5;
export const DOTS = GRID * GRID;
/** Resting fill-opacity of an unlit dot. */
export const BASE_OPACITY = 0.14;

const ALIASES: Record<DotMatrixVariantAlias, DotMatrixVariant> = {
  spiral: "spin",
  rain: "bars",
  snake: "orbit",
  scan: "wave",
};

export function resolveVariant(
  variant: DotMatrixVariant | DotMatrixVariantAlias,
): DotMatrixVariant {
  return (ALIASES as Record<string, DotMatrixVariant>)[variant] ?? (variant as DotMatrixVariant);
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const gauss = (d: number, sigma: number) => Math.exp(-((d / sigma) ** 2));
/** Signed distance from `phase` to the nearest integer, in [-0.5, 0.5]. */
const wrapDist = (phase: number) => phase - Math.round(phase);

/** Pattern intensity 0..1 for the dot at column x, row y at time t. */
export function patternIntensity(variant: DotMatrixVariant, x: number, y: number, t: number): number {
  const dx = x - 2;
  const dy = y - 2;
  const dist = Math.hypot(dx, dy);
  switch (variant) {
    case "wave": {
      // Diagonal swell travelling toward the far corner, one pass per 2.4s.
      const d = wrapDist((x + y) / 9 - t / 2.4) * 9;
      return gauss(d, 1.9);
    }
    case "ripple": {
      // Rings expanding from the center dot.
      const v = 0.5 + 0.5 * Math.cos(2 * Math.PI * (dist / 2.4 - t / 1.8));
      return v ** 1.6;
    }
    case "orbit": {
      // A comet head circling the ring with a fading trail; center pulses.
      if (dist === 0) return 0.32 + 0.18 * (0.5 + 0.5 * Math.sin(t * 3.4));
      const head = (t / 2.6) * Math.PI * 2 - Math.PI / 2;
      const angle = Math.atan2(dy, dx);
      let behind = (head - angle) % (Math.PI * 2);
      if (behind < 0) behind += Math.PI * 2;
      const radial = gauss(dist - 2, 0.85);
      return clamp01(Math.exp(-behind / 1.15) * radial + 0.12 * radial);
    }
    case "bars": {
      // Equalizer columns rising from the bottom at their own pace.
      const speed = [1.9, 2.6, 2.2, 3.1, 2.4][x] ?? 2.2;
      const phase = [0.4, 2.1, 4.0, 1.2, 5.3][x] ?? 0;
      const height = 2.6 + 2.2 * Math.sin(t * speed + phase);
      const level = 4 - y; // 0 at the bottom row
      return clamp01((height - level + 0.5) / 1.1);
    }
    case "spin": {
      // A plus sign rotating through the grid, arms fading with radius.
      if (dist === 0) return 1;
      const theta = (t / 2.4) * (Math.PI / 2);
      const angle = Math.atan2(dy, dx);
      const rel = Math.abs(wrapDist((angle - theta) / (Math.PI / 2))) * (Math.PI / 2);
      return clamp01(Math.exp(-((rel / 0.34) ** 2)) * (1 - 0.1 * dist));
    }
  }
}

/** Fill rank per dot index (row-major): lower fills earlier as progress grows. */
export function fillRanks(variant: DotMatrixVariant): number[] {
  const order: number[] = [];
  const push = (x: number, y: number) => order.push(y * GRID + x);
  switch (variant) {
    case "wave":
      for (let x = 0; x < GRID; x++) for (let y = 0; y < GRID; y++) push(x, y);
      break;
    case "bars":
      for (let x = 0; x < GRID; x++) for (let y = GRID - 1; y >= 0; y--) push(x, y);
      break;
    case "ripple": {
      const cells = Array.from({ length: DOTS }, (_, i) => i).sort((a, b) => {
        const da = Math.hypot((a % GRID) - 2, Math.floor(a / GRID) - 2);
        const db = Math.hypot((b % GRID) - 2, Math.floor(b / GRID) - 2);
        return da - db || a - b;
      });
      order.push(...cells);
      break;
    }
    case "orbit": {
      // Perimeter clockwise from the top-left, then the inner ring, center last.
      for (let x = 0; x < GRID; x++) push(x, 0);
      for (let y = 1; y < GRID; y++) push(GRID - 1, y);
      for (let x = GRID - 2; x >= 0; x--) push(x, GRID - 1);
      for (let y = GRID - 2; y >= 1; y--) push(0, y);
      push(1, 1); push(2, 1); push(3, 1); push(3, 2);
      push(3, 3); push(2, 3); push(1, 3); push(1, 2);
      push(2, 2);
      break;
    }
    case "spin": {
      // The plus first (center outward), then diagonals, then the rest.
      const cells = Array.from({ length: DOTS }, (_, i) => i).sort((a, b) => {
        const ax = (a % GRID) - 2, ay = Math.floor(a / GRID) - 2;
        const bx = (b % GRID) - 2, by = Math.floor(b / GRID) - 2;
        const ring = (x: number, y: number) =>
          x === 0 || y === 0 ? 0 : Math.abs(x) === Math.abs(y) ? 1 : 2;
        return ring(ax, ay) - ring(bx, by) || Math.hypot(ax, ay) - Math.hypot(bx, by) || a - b;
      });
      order.push(...cells);
      break;
    }
  }
  const ranks = new Array<number>(DOTS);
  order.forEach((dot, rank) => { ranks[dot] = rank; });
  return ranks;
}

/** Glyph dots in draw order: the check along its stroke, the cross arm by arm. */
export const CHECK_DOTS = [15, 21, 17, 13, 9];
export const CROSS_DOTS = [0, 24, 4, 20, 6, 18, 8, 16, 12];
