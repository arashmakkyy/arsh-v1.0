import type { CSSProperties, ReactNode } from "react";

export interface HoloCardProps {
  /** The face. Fill the whole card; it is clipped to the rounded shape. */
  front: ReactNode;
  /** The back. Leave it out for a tilt-only card that is not a button. */
  back?: ReactNode;
  flipped?: boolean;
  defaultFlipped?: boolean;
  onFlippedChange?: (flipped: boolean) => void;
  /** Largest lean in degrees. */
  maxTilt?: number;
  /** Strength of foil, glitter, and glare from 0 to 1. */
  intensity?: number;
  /** Follows device tilt on touch screens. On iOS permission is asked on the first tap. */
  gyroscope?: boolean;
  /** Accessible name. Defaults to the text on the card. */
  label?: string;
  /** Class on the root. Set width here; the card keeps a 5:7 ratio. */
  className?: string;
  style?: CSSProperties;
}

