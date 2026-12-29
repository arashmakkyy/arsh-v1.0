import type { CSSProperties, ReactNode } from "react";

export type StickerShape = "circle" | "rounded" | "pill";

export interface StickerPlacement {
  /** Center across the surface, from 0 to 1 (measured from the inline start). */
  x: number;
  /** Center down the surface, from 0 to 1. */
  y: number;
  /** Rotation in degrees. */
  rotate: number;
}

export interface StickerPeelItem {
  /** Stable id, used as the key in positions. */
  id: string;
  /** Accessible name, such as "Arsh mark sticker". */
  label: string;
  /** The printed face inside the white die cut border. Give it a fixed size. */
  content: ReactNode;
  /** Starting center across the surface, from 0 to 1. */
  x: number;
  /** Starting center down the surface, from 0 to 1. */
  y: number;
  /** Starting rotation in degrees. */
  rotate?: number;
  /** Outline of the die cut. The peel starts from the real edge of this shape. */
  shape?: StickerShape;
}

export interface StickerPeelLabels {
  /** Visually hidden keyboard instructions. */
  help: string;
  /** Announced when a sticker peels off and is being carried. */
  peeledOff: (label: string) => string;
  /** Announced when a sticker is picked up from the keyboard. */
  pickedUp: (label: string) => string;
  /** Announced when a sticker settles back down. */
  stuckDown: (label: string) => string;
  /** Announced when a carried sticker returns to where it was picked up. */
  putBack: (label: string) => string;
}

export const DEFAULT_LABELS: StickerPeelLabels = {
  help: "Drag to peel and move. With the keyboard, press Enter to pick up, arrow keys to move, and Enter to stick down.",
  peeledOff: (label) => `${label} peeled off.`,
  pickedUp: (label) => `${label} picked up. Move with the arrow keys, press Enter to stick it down, or Escape to put it back.`,
  stuckDown: (label) => `${label} stuck down.`,
  putBack: (label) => `${label} put back.`,
};

export interface StickerPeelProps {
  /** The stickers, each with an id, label, content, starting center, optional rotate, and shape. */
  stickers: StickerPeelItem[];
  /** Controlled placements by id. Each is { x, y, rotate } with x and y from 0 to 1. */
  positions?: Record<string, StickerPlacement>;
  /** Called once a sticker settles somewhere new, with every placement. */
  onPositionsChange?: (positions: Record<string, StickerPlacement>) => void;
  /** Accessible name of the surface. */
  label?: string;
  /** Content drawn on the surface under the stickers. */
  children?: ReactNode;
  /** Class on the surface. Give it a size and background here. */
  className?: string;
  /** Inline style on the surface. */
  style?: CSSProperties;
  /** Localizable help text and announcements. */
  labels?: Partial<StickerPeelLabels>;
}
