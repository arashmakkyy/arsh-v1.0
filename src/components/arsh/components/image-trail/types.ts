import type { CSSProperties, ReactNode } from "react";

export interface TrailImage {
  src: string;
  alt?: string;
}

export interface ImageTrailProps {
  /** Photos shown in order along the trail. Pass small renditions; a photo is never shown larger than `size`. */
  images: TrailImage[];
  /** Content laid over the trail, such as a headline. Links and buttons inside stay clickable. */
  children?: ReactNode;
  /** Pointer travel between photos, in px. */
  spacing?: number;
  /** How long a photo stays before it fades, in ms. */
  lifetime?: number;
  /** Photo width in px. */
  size?: number;
  /** Photo width divided by height. */
  aspectRatio?: number;
  /** Largest lean in degrees at full pointer speed. */
  maxTilt?: number;
  /** How many photos can be on screen at once. */
  poolSize?: number;
  /**
   * Plays one short S-curve sweep of photos the first time the area scrolls
   * into view, hinting at the effect. Skipped with reduced motion or once
   * the pointer has moved in.
   */
  intro?: boolean;
  /** Stops new photos and gives touch scrolling back to the page. */
  disabled?: boolean;
  /** Extra class on the root. Give the root a height. */
  className?: string;
  /** Inline styles on the root. */
  style?: CSSProperties;
}
