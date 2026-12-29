import type { CSSProperties, ReactNode } from "react";

export interface GravityWellProps {
  /** One tile per child. Photos, avatars, icons, or any small content. */
  children: ReactNode;
  /** Fixed column count. Leave it out to fit as many columns as minTileSize allows. */
  columns?: number;
  /** Smallest tile width in px when columns is not set. */
  minTileSize?: number;
  /** Gap between tiles in px. */
  gap?: number;
  /** Reach of the well in px. */
  radius?: number;
  /** Pull strength from 0 to about 1.5. */
  strength?: number;
  /** Called when a click or key sends a shockwave, with its origin in px from the top start of the grid. */
  onPulse?: (origin: { x: number; y: number }) => void;
  /** Accessible name for the grid. */
  label?: string;
  /** Extra class on the root. */
  className?: string;
  /** Inline styles on the root. */
  style?: CSSProperties;
}
