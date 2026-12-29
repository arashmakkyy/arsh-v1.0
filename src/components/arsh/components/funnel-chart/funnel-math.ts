import type { FunnelSegment, FunnelStage } from "./types";

/** Segment paint: pure colour (glow / legend) as a CSS var defined on the root. */
export const SEG_VARS = [
  "var(--fc-seg-0)",
  "var(--fc-seg-1)",
  "var(--fc-seg-2)",
  "var(--fc-seg-3)",
  "var(--fc-seg-4)",
  "var(--fc-seg-5)",
] as const;

export const segColor = (index: number): string =>
  SEG_VARS[index % SEG_VARS.length] ?? SEG_VARS[0];

/** Band fill: segment colour mixed toward the surface (24% total, 42% split). */
export const bandFill = (index: number, mix: number) =>
  `color-mix(in oklab, ${segColor(index)} ${mix.toFixed(1)}%, var(--surface))`;

export interface FunnelModel {
  /** Shown total per stage for the current view. */
  shown: number[];
  /** Per-segment values per stage: segValues[segment][stage]. */
  segValues: number[][];
  /** Scale denominator: first shown total (band fills the thickness there). */
  scaleMax: number;
  isolated: number; // segment index or -1
  split: boolean;
  empty: boolean;
}

export function buildModel(
  stages: FunnelStage[],
  segments: FunnelSegment[] | undefined,
  view: string,
): FunnelModel {
  const segs = segments ?? [];
  const segValues = segs.map((seg) =>
    stages.map((stage) => Math.max(0, stage.values?.[seg.key] ?? 0)),
  );
  const totals = stages.map((stage, i) =>
    segs.length
      ? segValues.reduce((sum, row) => sum + (row[i] ?? 0), 0)
      : Math.max(0, stage.value ?? 0),
  );
  const isolated = segs.findIndex((seg) => seg.key === view);
  const shown = isolated >= 0 ? [...(segValues[isolated] ?? [])] : totals;
  return {
    shown,
    segValues,
    scaleMax: shown[0] ?? 0,
    isolated,
    split: view === "split" && segs.length > 1,
    empty: (shown[0] ?? 0) <= 0,
  };
}

export interface LayerTarget {
  /** Boundary offsets from the centre line at each stage (start edge, end edge). */
  start: number[];
  end: number[];
  mix: number;
  opacity: number;
}

/**
 * Target geometry per painted layer. Offsets are signed distances from the
 * band centre line; `usable` is the full thickness available at scaleMax.
 * Without segments there is one layer; with segments every segment paints,
 * stacked in order, isolated ones fading out in place.
 */
export function layerTargets(model: FunnelModel, usable: number): LayerTarget[] {
  const { shown, segValues, scaleMax, isolated, split } = model;
  const thick = (value: number) => (scaleMax > 0 ? (value / scaleMax) * usable : 0);
  if (!segValues.length) {
    const half = shown.map((v) => thick(v) / 2);
    return [{ start: half.map((h) => -h), end: half, mix: 24, opacity: 1 }];
  }
  return segValues.map((row, s) => {
    const start: number[] = [];
    const end: number[] = [];
    shown.forEach((total, i) => {
      if (isolated >= 0 && s !== isolated) {
        // Keep the total-view slot (total scale) so the layer fades in place.
        const totalAll = segValues.reduce((sum, r) => sum + (r[i] ?? 0), 0);
        const totalScale = segValues.reduce((sum, r) => sum + (r[0] ?? 0), 0);
        const at = (v: number) => (totalScale > 0 ? (v / totalScale) * usable : 0);
        const before = segValues
          .slice(0, s)
          .reduce((sum, r) => sum + at(r[i] ?? 0), 0);
        start.push(-at(totalAll) / 2 + before);
        end.push(-at(totalAll) / 2 + before + at(row[i] ?? 0));
        return;
      }
      const totalThick = thick(total);
      const before =
        isolated >= 0
          ? 0
          : segValues.slice(0, s).reduce((sum, r) => sum + thick(r[i] ?? 0), 0);
      const own = isolated >= 0 ? totalThick : thick(row[i] ?? 0);
      const gapShift = split ? (s - (segValues.length - 1) / 2) * 2 : 0;
      start.push(-totalThick / 2 + before + gapShift);
      end.push(-totalThick / 2 + before + own + gapShift);
    });
    return {
      start,
      end,
      mix: split ? 42 : 24,
      opacity: isolated >= 0 && s !== isolated ? 0 : 1,
    };
  });
}

const ease = (u: number) => (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, u)))) / 2;

/** Boundary offset at position `pos` along the flow axis. */
export function boundaryAt(
  values: number[],
  pos: number,
  step: number,
  transHalf: number,
): number {
  const n = values.length;
  if (!n) return 0;
  const k = Math.round(pos / step);
  if (k >= 1 && k <= n - 1) {
    const boundary = k * step;
    if (Math.abs(pos - boundary) < transHalf) {
      const u = (pos - (boundary - transHalf)) / (2 * transHalf);
      const a = values[k - 1] ?? 0;
      return a + ((values[k] ?? 0) - a) * ease(u);
    }
  }
  const idx = Math.min(n - 1, Math.max(0, Math.floor(pos / step)));
  return values[idx] ?? 0;
}

/** SVG path for one layer; `vertical` swaps the axes. */
export function layerPath(
  start: number[],
  end: number[],
  length: number,
  step: number,
  center: number,
  grow: number,
  vertical: boolean,
): string {
  const transHalf = Math.min(30, step * 0.42);
  const pts: string[] = [];
  const point = (pos: number, off: number) => {
    const cross = center + off * grow;
    return vertical ? `${cross.toFixed(1)},${pos.toFixed(1)}` : `${pos.toFixed(1)},${cross.toFixed(1)}`;
  };
  for (let pos = 0; pos <= length; pos += 3) {
    pts.push(point(pos, boundaryAt(start, pos, step, transHalf)));
  }
  pts.push(point(length, boundaryAt(start, length, step, transHalf)));
  for (let pos = length; pos >= 0; pos -= 3) {
    pts.push(point(pos, boundaryAt(end, pos, step, transHalf)));
  }
  pts.push(point(0, boundaryAt(end, 0, step, transHalf)));
  return `M${pts.join("L")}Z`;
}

export const formatCompact = (value: number) =>
  new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(Math.round(value));

export const formatFull = (value: number) =>
  new Intl.NumberFormat("en").format(Math.round(value));

/** 61% / 8.4% / 3.6% style percent from a 0..1 ratio. */
export function formatPct(ratio: number): string {
  const pct = ratio * 100;
  if (!Number.isFinite(pct)) return "0%";
  return `${pct >= 10 || pct === 0 ? Math.round(pct) : pct.toFixed(1)}%`;
}

/** Segment colour tokens: accent first, then sampled category hues, dark-lifted. */
export const SEG_VARS_CLASS = [
  "[--fc-seg-0:var(--accent)]",
  "dark:[--fc-seg-0:oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)]",
  "[--fc-seg-1:oklch(from_var(--tone-orchid)_calc(l*0.865)_calc(c*1.12)_calc(h-6))]",
  "dark:[--fc-seg-1:oklch(from_var(--tone-orchid)_calc(min(l*0.72,0.54))_calc(c*1.12)_calc(h-6))]",
  "[--fc-seg-2:oklch(from_var(--tone-amber)_calc(l*1.24)_calc(c*1.5)_calc(h+15))]",
  "dark:[--fc-seg-2:oklch(from_var(--tone-amber)_calc(min(l*0.9,0.72))_calc(c*1.38)_calc(h+8))]",
  "[--fc-seg-3:oklch(from_var(--tone-green)_calc(l*1.04)_calc(c*1.375)_calc(h-12))]",
  "dark:[--fc-seg-3:oklch(from_var(--tone-green)_calc(min(l*0.78,0.62))_calc(c*1.2)_calc(h-12))]",
  "[--fc-seg-4:oklch(from_var(--tone-rose)_l_calc(c*1.05)_h)]",
  "dark:[--fc-seg-4:oklch(from_var(--tone-rose)_calc(min(l*0.85,0.6))_c_h)]",
  "[--fc-seg-5:oklch(from_var(--tone-sky)_calc(l*1.06)_calc(c*1.6)_calc(h+19))]",
  "dark:[--fc-seg-5:oklch(from_var(--tone-sky)_calc(min(l*0.82,0.63))_calc(c*1.45)_calc(h+19))]",
].join(" ");

