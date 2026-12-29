import type { CSSProperties } from "react";

export interface MoodboardPhoto {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface InfiniteMoodboardProps {
  /** Photos to scatter. They repeat in a pattern that never places a photo beside a copy of itself (with 20 or more photos). */
  photos: MoodboardPhoto[];
  /** Grid cell size in px. Each cell holds one photo. Defaults to about a quarter of the frame width, between 130 and 240. */
  cellSize?: number;
  /** Called when a photo opens or closes. */
  onFocusChange?: (photo: MoodboardPhoto | null) => void;
  /** Accessible name for the board. */
  label?: string;
  /** CSS aspect ratio of the frame. */
  aspectRatio?: string;
  className?: string;
  style?: CSSProperties;
}
