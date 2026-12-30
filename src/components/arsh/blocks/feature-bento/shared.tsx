import type { CSSProperties } from "react";

/** Series blue pinned to the reference lightness/chroma in both themes. */
export const SERIES_BLUE =
  "oklch(from var(--series-1) calc(min(l + 0.07, 0.73)) calc(min(c + 0.04, 0.15)) calc(h + 10))";
/** Warm amber for the second collaborator, pinned the same way. */
export const SERIES_AMBER =
  "oklch(from var(--tone-amber) calc(0.72 - max(0, l - 0.6) * 0.37) calc(c + 0.06) calc(h + 6 - max(0, l - 0.6) * 100))";

/** Inner illustration card: white in light, lifted surface in dark. */
export const CARD_BG = "oklch(from var(--surface-raised) calc(l + 0.015) c h)";
export const cardStyle: CSSProperties = { background: CARD_BG };

export const EASE = "cubic-bezier(0.22,1,0.36,1)";
export const SPRING = "var(--ease-spring)";

export type OrbKind = "sky" | "mint" | "deep";

/**
 * Glossy presence orb (the reference ships three 24px avatar images, pixel-
 * identical in both themes): blue with a peach bottom crescent, mint with a
 * yellow-green core, deep blue with a cyan band. Absolute lightness/chroma
 * pinned to the reference samples; hue rides the tone tokens.
 */
export function Orb({ kind, className }: { kind: OrbKind; className?: string }) {
  const sky = (l: number, c: number, dh = 0) =>
    `oklch(from var(--tone-sky) ${l} ${c} calc(h + ${dh}))`;
  const mint = (l: number, c: number, dh = 0) =>
    `oklch(from var(--tone-green) ${l} ${c} calc(h + ${dh}))`;
  const warm = (l: number, c: number) => `oklch(from var(--tone-amber) ${l} ${c} calc(h + 2))`;
  const gloss =
    "radial-gradient(circle at 30% 20%, color-mix(in oklab, var(--control-thumb) 95%, transparent) 0%, color-mix(in oklab, var(--control-thumb) 35%, transparent) 20%, transparent 44%)";
  const layers: Record<OrbKind, string[]> = {
    sky: [
      gloss,
      `radial-gradient(ellipse 100% 62% at 50% 104%, ${warm(0.91, 0.05)} 0 55%, transparent 88%)`,
      `radial-gradient(circle at 112% 42%, ${warm(0.88, 0.04)} 0%, transparent 58%)`,
      `radial-gradient(circle at 44% 46%, ${sky(0.72, 0.15, 12)} 0%, ${sky(0.6, 0.17, 14)} 58%, transparent 82%)`,
      `linear-gradient(160deg, ${sky(0.78, 0.1, 6)}, ${sky(0.52, 0.16, 16)})`,
    ],
    mint: [
      gloss,
      `radial-gradient(ellipse 100% 62% at 50% 104%, ${mint(0.84, 0.12, 20)} 0 52%, transparent 88%)`,
      `radial-gradient(circle at 42% 44%, ${mint(0.85, 0.15, -38)} 0%, ${mint(0.79, 0.16, -24)} 56%, transparent 82%)`,
      `linear-gradient(160deg, ${mint(0.85, 0.1, -10)}, ${mint(0.6, 0.14, 12)})`,
    ],
    deep: [
      gloss,
      `radial-gradient(ellipse 42% 88% at 25% 50%, ${sky(0.8, 0.11, -4)} 0%, transparent 72%)`,
      `radial-gradient(circle at 70% 50%, ${sky(0.58, 0.19, 22)} 0%, ${sky(0.47, 0.19, 26)} 72%, transparent 96%)`,
      `linear-gradient(150deg, ${sky(0.72, 0.15, 14)}, ${sky(0.46, 0.18, 28)})`,
    ],
  };
  const rim =
    kind === "mint"
      ? `oklch(from var(--tone-green) 0.42 0.1 calc(h + 14) / 0.5)`
      : `oklch(from var(--tone-sky) 0.34 0.13 calc(h + 18) / 0.55)`;
  const style: CSSProperties = {
    background: layers[kind].join(","),
    border: `2px solid ${CARD_BG}`,
    boxShadow: `inset 0 0 0 1px ${rim}, inset -3px -4px 6px color-mix(in oklab, var(--foreground) 12%, transparent)`,
  };
  return <span aria-hidden className={className} style={style} />;
}
