import type { CSSProperties, ReactNode } from "react";

export interface DataFlowNode {
  id?: string;
  label: string;
  /** Second line under the label (hidden in the stacked layout). */
  meta?: string;
  /** One-line tag shown while the node is hovered. */
  detail?: string;
  /**
   * SVG path data on a 24 by 24 viewBox painted in `color`, an image URL
   * for a full-color logo, or any ReactNode (a lucide icon, a brand mark).
   */
  icon?: string | ReactNode;
  /** Paint for path-data icons; defaults to the muted text token. */
  color?: string;
}

export interface DataFlowDestination extends DataFlowNode {
  /**
   * Fraction of processed records this destination receives, thinned
   * evenly: 0.34 sends about every third record. Defaults to 1.
   */
  share?: number;
}

export interface DataFlowCore {
  label?: string;
  detail?: string;
  countLabel?: string;
  countStart?: number;
}

export interface DataFlowProps {
  sources?: DataFlowNode[];
  destinations?: DataFlowDestination[];
  core?: DataFlowCore;
  /** Multiplies the flow speed. At 1 a record takes about four seconds end to end. 0 holds still. */
  speed?: number;
  /** Holds the flow still where it is, easing to rest instead of stopping in one frame. */
  paused?: boolean;
  /** Color of processed records, trails, and active paths. Defaults to the accent token. */
  accent?: string;
  /** Accessible description of the diagram, built from the labels when left out. */
  label?: string;
  /** Optional visible caption under the diagram, rendered as a figcaption. */
  caption?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export type HoverTarget =
  | { kind: "source"; index: number }
  | { kind: "destination"; index: number }
  | { kind: "core" }
  | null;
