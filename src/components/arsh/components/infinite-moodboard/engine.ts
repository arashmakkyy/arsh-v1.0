import type { MoodboardPhoto } from "./types";

/** Deterministic 0..1 hash per cell + salt, so layout is stable across mounts. */
export function hash01(col: number, row: number, salt: number): number {
  let h = (col * 374761393 + row * 668265263 + salt * 2246822519) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * Repeating scatter pattern. The index advances along rows and wraps through
 * two interleaved halves, so a photo never sits beside a copy of itself and
 * the pattern repeats with a period tied to the photo count.
 */
export function photoIndex(col: number, row: number, count: number): number {
  if (count <= 1) return 0;
  const half = Math.ceil(count / 2);
  const base = (((col + 2 * row) % half) + half) % half;
  const idx = base + ((((col + row) % 2) + 2) % 2 === 1 ? half : 0);
  return idx >= count ? idx - half : idx;
}

export interface CellLayout {
  width: number;
  height: number;
  /** Center offset from the cell center, px. */
  ox: number;
  oy: number;
  /** 0..1 — how strongly this photo trails camera motion. */
  depth: number;
}

export function cellLayout(
  col: number,
  row: number,
  cell: number,
  photo: MoodboardPhoto,
): CellLayout {
  const scale = 0.66 + hash01(col, row, 1) * 0.26;
  const width = cell * scale;
  const height = width * (photo.height / Math.max(1, photo.width));
  return {
    width,
    height,
    ox: (hash01(col, row, 2) - 0.5) * cell * 0.18,
    oy: (hash01(col, row, 3) - 0.5) * cell * 0.18,
    depth: hash01(col, row, 4),
  };
}

/** Default cell: about a quarter of the frame width, clamped to 130–240. */
export function defaultCell(frameWidth: number): number {
  const raw = frameWidth < 560 ? frameWidth / 2.3 : frameWidth / 3.6;
  return Math.min(240, Math.max(130, raw));
}

export interface CellRange {
  c0: number;
  c1: number;
  r0: number;
  r1: number;
}

export function visibleRange(
  camX: number,
  camY: number,
  frameW: number,
  frameH: number,
  cell: number,
): CellRange {
  return {
    c0: Math.floor(camX / cell) - 1,
    c1: Math.floor((camX + frameW) / cell) + 1,
    r0: Math.floor(camY / cell) - 1,
    r1: Math.floor((camY + frameH) / cell) + 1,
  };
}

export function sameRange(a: CellRange, b: CellRange): boolean {
  return a.c0 === b.c0 && a.c1 === b.c1 && a.r0 === b.r0 && a.r1 === b.r1;
}
