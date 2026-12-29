import type { CSSProperties, ReactNode } from "react";

export interface OrbitLogo {
  id?: string;
  name: string;
  /**
   * SVG path data on a 24 by 24 viewBox (the Simple Icons format) painted in
   * `color`, an image URL for a full color mark, or any ReactNode.
   */
  icon: string | ReactNode;
  /** Paint for path-data icons. Leave out for black and white brands. */
  color?: string;
  category?: string;
  description?: string;
  connected?: boolean;
  href?: string;
}

export interface OrbitLogosProps {
  logos: OrbitLogo[];
  /** Content of the center disc, such as your product mark. */
  center?: ReactNode;
  onSelect?: (logo: OrbitLogo | null, index: number) => void;
  onConnect?: (logo: OrbitLogo, index: number) => void | Promise<unknown>;
  defaultSelected?: string | null;
  selected?: string | null;
  /** Rotation speed multiplier. 1 turns the inner ring in 64s, outer in 88s. */
  speed?: number;
  paused?: boolean;
  allLabel?: string;
  label?: string;
  className?: string;
  style?: CSSProperties;
}

export type ConnectState = "idle" | "connecting" | "error";
