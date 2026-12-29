/**
 * Series hues derived from the accent with relative oklch: the first profile
 * takes the accent itself (lifted in dark mode), the second rotates toward
 * orchid, the third toward amber. `light-dark()` follows the foundation
 * color-scheme, so both dark selectors and every accent preset apply.
 */
export const SLOT_COLORS = [
  "light-dark(var(--accent), oklch(from var(--accent) calc(min(l + 0.17, 0.72)) calc(c * 0.94) calc(h - 2)))",
  "light-dark(oklch(from var(--accent) calc(l - 0.09) calc(c * 0.95) calc(h + 57)), oklch(from var(--accent) calc(min(l - 0.065, 0.55)) calc(c * 1.05) calc(h + 67)))",
  "light-dark(oklch(from var(--accent) calc(l + 0.14) c calc(h + 184)), oklch(from var(--accent) calc(min(l + 0.08, 0.66)) calc(c * 1.15) calc(h + 174)))",
] as const;

export const SLOT_FILL_OPACITY = [0.12, 0.06, 0.06] as const;

export interface Point {
  x: number;
  y: number;
}

/** Unit direction of axis `index`, clockwise from the top (mirrored in RTL). */
export function axisDir(index: number, count: number, rtl: boolean): Point {
  const angle = (index / count) * Math.PI * 2;
  return { x: Math.sin(angle) * (rtl ? -1 : 1), y: -Math.cos(angle) };
}

export function polygonPath(points: Point[]): string {
  if (!points.length) return "";
  return (
    points
      .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(2)},${p.y.toFixed(2)}`)
      .join("") + "Z"
  );
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export interface WebLayout {
  /** Stage width (the measured container width). */
  width: number;
  /** Label ring around the web. */
  ring: number;
  /** Web diameter. */
  web: number;
  /** Stage height. */
  height: number;
  center: Point;
  radius: number;
}

export function layoutWeb(containerWidth: number, size: number): WebLayout {
  const width = Math.max(containerWidth, 0);
  const ring = width < 360 ? 45 : 64;
  const web = clamp(Math.min(size, width - ring * 2), 0, size);
  return {
    width,
    ring,
    web,
    height: web + ring * 2,
    center: { x: width / 2, y: ring + web / 2 },
    radius: web / 2,
  };
}

/** Anchor point a label hangs from: just past its vertex, along the axis. */
export function labelAnchor(layout: WebLayout, dir: Point): Point {
  return {
    x: layout.center.x + dir.x * (layout.radius + 10),
    y: layout.center.y + dir.y * (layout.radius + 12),
  };
}

export type LabelAnchorKind = "center" | "start" | "end";

export function labelKind(dir: Point): LabelAnchorKind {
  if (Math.abs(dir.x) < 0.1) return "center";
  return dir.x > 0 ? "start" : "end";
}

export const TOOLTIP_WIDTH = 164;

/**
 * Tooltip slot past the axis label: pushed to the outer side of the web and
 * clamped inside the stage at every width.
 */
export function tooltipPos(
  layout: WebLayout,
  dir: Point,
  height: number,
): Point {
  const anchor = labelAnchor(layout, dir);
  const x = clamp(
    anchor.x + (dir.x >= -0.1 ? 60 : -(TOOLTIP_WIDTH + 60)),
    0,
    Math.max(layout.width - TOOLTIP_WIDTH, 0),
  );
  const y = clamp(
    anchor.y + (dir.y < 0 ? -97 : 16),
    Math.max(layout.ring - 53, 0),
    Math.max(layout.height - height - 10, 0),
  );
  return { x, y };
}
