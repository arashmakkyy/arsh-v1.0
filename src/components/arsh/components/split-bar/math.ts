import type { SplitSegment } from "./types";

/**
 * Series paint derived from the accent: series 1 is the accent itself,
 * series 2-4 rotate its hue (violet / amber / teal at the blue preset),
 * then two neutrals meant for catch-all shares such as Referral or Other.
 * Dark variants lift lightness so segments stay legible on dark surfaces.
 */
const SERIES: Array<{ light: string; dark: string }> = [
  {
    light: "oklch(from var(--accent) l c h)",
    dark: "oklch(from var(--accent) calc(max(l, min(l + 0.06, 0.63))) calc(c * 0.95) h)",
  },
  {
    light: "oklch(from var(--accent) clamp(0.45, calc(l - 0.09), 0.76) 0.19 calc(h + 57))",
    dark: "oklch(from var(--accent) clamp(0.45, calc(l - 0.055), 0.6) 0.21 calc(h + 69))",
  },
  {
    light: "oklch(from var(--accent) clamp(0.45, calc(l + 0.13), 0.76) 0.18 calc(h + 184))",
    dark: "oklch(from var(--accent) clamp(0.5, calc(l + 0.08), 0.66) 0.21 calc(h + 178))",
  },
  {
    light: "oklch(from var(--accent) clamp(0.45, l, 0.76) 0.21 calc(h + 292))",
    dark: "oklch(from var(--accent) clamp(0.45, calc(l - 0.04), 0.6) 0.18 calc(h + 257))",
  },
];

const NEUTRALS = [
  "light-dark(oklch(52% 0 0), oklch(67% 0 0))",
  "light-dark(oklch(88.5% 0 0), oklch(33% 0 0))",
];

/** The saturated edge-cap color for a segment (or its custom color). */
export function seriesColor(index: number, custom?: string): string {
  if (custom) return custom;
  if (index < SERIES.length) {
    const s = SERIES[index]!;
    return `light-dark(${s.light}, ${s.dark})`;
  }
  return NEUTRALS[(index - SERIES.length) % NEUTRALS.length]!;
}

/** The soft segment fill: the series color mixed toward the surface. */
export const fillColor = (index: number, custom?: string): string =>
  `color-mix(in oklab, ${seriesColor(index, custom)} 42%, var(--surface))`;

export interface PlacedSegment {
  segment: SplitSegment;
  /** Index in the original data, so colors stay put when neighbours hide. */
  index: number;
  share: number;
  /** Target edges as fractions of the bar width, after any highlight widening. */
  start: number;
  end: number;
  /** Resting edges before widening, used to find the segment under the pointer. */
  restStart: number;
  restEnd: number;
}

/**
 * Lay out the visible segments. The highlighted segment widens by about
 * 4.5% of the bar, or enough to fit its name and share when it is small,
 * while the others give way proportionally so the bar stays at 100%.
 */
export function layoutSegments(
  visible: Array<{ segment: SplitSegment; index: number; share: number }>,
  highlightId: string | null,
  fitWidth: (segment: SplitSegment, share: number) => number,
  barWidth: number,
): PlacedSegment[] {
  const shares = visible.map((v) => v.share);
  const hi = visible.findIndex((v) => v.segment.id === highlightId);
  if (hi >= 0 && visible.length > 1 && barWidth > 0) {
    const current = shares[hi]!;
    const wanted = Math.min(
      0.92,
      Math.max(current + 0.045, fitWidth(visible[hi]!.segment, current) / barWidth),
    );
    if (wanted > current) {
      const scale = (1 - wanted) / Math.max(1 - current, 1e-9);
      for (let i = 0; i < shares.length; i++) {
        shares[i] = i === hi ? wanted : shares[i]! * scale;
      }
    }
  }
  let rest = 0;
  let edge = 0;
  return visible.map((v, i) => {
    const placed: PlacedSegment = {
      ...v,
      start: edge,
      end: edge + shares[i]!,
      restStart: rest,
      restEnd: rest + v.share,
    };
    edge = placed.end;
    rest = placed.restEnd;
    return placed;
  });
}

const measureCache = new Map<string, number>();
let measureCtx: CanvasRenderingContext2D | null = null;

/** Canvas text metrics, cached per font, so label fitting never reads layout. */
export function measureText(text: string, font: string): number {
  const key = `${font}|${text}`;
  const hit = measureCache.get(key);
  if (hit !== undefined) return hit;
  if (typeof document !== "undefined") {
    measureCtx ??= document.createElement("canvas").getContext("2d");
  }
  let width = text.length * 7;
  if (measureCtx) {
    measureCtx.font = font;
    width = measureCtx.measureText(text).width;
  }
  measureCache.set(key, width);
  return width;
}

export const NAME_FONT = "400 12px 'Inter Variable', Inter, ui-sans-serif, system-ui, sans-serif";
export const SHARE_FONT = "500 12px 'Inter Variable', Inter, ui-sans-serif, system-ui, sans-serif";

/** Width of the inside label: name, a 5px gap, then the share. */
export function insideLabelWidth(label: string, shareText: string): number {
  return measureText(label, NAME_FONT) + 5 + measureText(shareText, SHARE_FONT);
}

/** Width of the outside label: name, a 4px gap, then the share. */
export function outsideLabelWidth(label: string, shareText: string): number {
  return measureText(label, NAME_FONT) + 4 + measureText(shareText, SHARE_FONT);
}

export interface OutsidePlacement {
  id: string;
  /** Label centre in px from the inline-start edge of the bar. */
  centre: number;
  width: number;
}

/**
 * Place outside labels under their segment centres, pushed apart so they
 * never overlap and clamped inside the bar.
 */
export function placeOutsideLabels(
  items: Array<{ id: string; centre: number; width: number }>,
  barWidth: number,
): OutsidePlacement[] {
  const gap = 16;
  const placed = items.map((item) => ({ ...item }));
  for (const item of placed) {
    item.centre = Math.min(
      Math.max(item.centre, item.width / 2 + 2),
      Math.max(barWidth - item.width / 2 - 2, item.width / 2 + 2),
    );
  }
  for (let i = placed.length - 2; i >= 0; i--) {
    const next = placed[i + 1]!;
    const item = placed[i]!;
    const limit = next.centre - (next.width + item.width) / 2 - gap;
    if (item.centre > limit) item.centre = Math.max(limit, item.width / 2 + 2);
  }
  for (let i = 1; i < placed.length; i++) {
    const prev = placed[i - 1]!;
    const item = placed[i]!;
    const limit = prev.centre + (prev.width + item.width) / 2 + gap;
    if (item.centre < limit) {
      item.centre = Math.min(limit, Math.max(barWidth - item.width / 2 - 2, item.width / 2 + 2));
    }
  }
  return placed;
}
