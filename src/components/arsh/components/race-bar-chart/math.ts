import type { RaceFrame, RaceItem } from "./types";

export const ROW_H = 36;
export const LABEL_W = 128;
export const LABEL_GAP = 12;
export const VALUE_RESERVE = 64;

const compact = new Intl.NumberFormat("en", {
  notation: "compact",
  maximumFractionDigits: 1,
});

export const defaultFormat = (value: number): string =>
  compact.format(Math.round(value));

export const fill = (template: string, vars: Record<string, string>): string =>
  template.replace(/\{(\w+)\}/g, (_, key: string) => vars[key] ?? "");

/** Interpolated value of every item at continuous time `t` (frame units). */
export function valuesAt(
  items: RaceItem[],
  frames: RaceFrame[],
  t: number,
): Map<string, number> {
  const last = Math.max(0, frames.length - 1);
  const clamped = Math.min(Math.max(t, 0), last);
  const lo = Math.floor(clamped);
  const hi = Math.min(lo + 1, last);
  const frac = clamped - lo;
  const out = new Map<string, number>();
  for (const item of items) {
    const a = frames[lo]?.values[item.id] ?? 0;
    const b = frames[hi]?.values[item.id] ?? 0;
    out.set(item.id, a + (b - a) * frac);
  }
  return out;
}

/** Rank (0 = leader) per item id; ties keep item order. */
export function ranksOf(
  items: RaceItem[],
  values: Map<string, number>,
): Map<string, number> {
  const order = items
    .map((item, index) => ({ id: item.id, index, value: values.get(item.id) ?? 0 }))
    .sort((a, b) => b.value - a.value || a.index - b.index);
  const ranks = new Map<string, number>();
  order.forEach((entry, rank) => ranks.set(entry.id, rank));
  return ranks;
}

function niceStep(raw: number): number {
  if (!(raw > 0)) return 1;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const norm = raw / pow;
  const step = norm >= 5 ? 5 : norm >= 2 ? 2 : 1;
  return step * pow;
}

/** Axis ticks: nice steps up to the leader, count adapts to plot width. */
export function ticksFor(maxValue: number, plotWidth: number): number[] {
  if (!(maxValue > 0)) return [];
  const domain = (maxValue * plotWidth) / Math.max(plotWidth - VALUE_RESERVE, 1);
  const target = Math.min(4, Math.max(2, Math.round(plotWidth / 140)));
  const step = niceStep(domain / target);
  const ticks: number[] = [];
  for (let v = step; v <= maxValue + step * 1e-9; v += step) ticks.push(v);
  return ticks;
}

/**
 * Series paint derived from the accent: series 1 is the accent itself,
 * series 2-4 rotate its hue (violet / amber / teal at the blue preset).
 * Dark variants lift lightness toward 0.63 like other Arsh accents.
 */
const SERIES: Array<{ l: string; c: string; h: string }> = [
  { l: "l", c: "c", h: "h" },
  { l: "calc(l * 0.82)", c: "calc(c * 1.06)", h: "calc(h + 61)" },
  { l: "calc(l * 1.23)", c: "c", h: "calc(h - 172)" },
  { l: "calc(l * 0.98)", c: "calc(c * 1.18)", h: "calc(h - 64)" },
];

export function seriesColor(index: number): string {
  const s = SERIES[index % SERIES.length] ?? SERIES[0]!;
  const light = `oklch(from var(--accent) ${s.l} ${s.c} ${s.h})`;
  const darkL =
    s.l === "l"
      ? "calc(max(l, min(l + 0.08, 0.63)))"
      : `calc(max(${s.l}, min(${s.l} + 0.08, 0.63)))`;
  const dark = `oklch(from var(--accent) ${darkL} ${s.c} ${s.h})`;
  return `light-dark(${light}, ${dark})`;
}

export const barFill = (index: number, mix: number): string =>
  `color-mix(in oklab, ${seriesColor(index)} ${mix}%, var(--surface))`;
