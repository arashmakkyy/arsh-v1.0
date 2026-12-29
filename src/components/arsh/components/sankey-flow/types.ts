import type { Ref } from "react";

export interface SankeyNode {
  id: string;
  label: string;
  /** Stage index. Defaults to the node's distance from a source. */
  column?: number;
}

export interface SankeyLink {
  source: string;
  target: string;
  value: number;
}

export interface SankeyLabels {
  /** Flow toggle text. */
  flow: string;
  /** Tooltip/table column headings. */
  from: string;
  to: string;
  value: string;
  shareOfSource: string;
  /** Prefix for an outgoing row in the node tooltip, e.g. "to Activated". */
  toPrefix: string;
  /** Word joining a link's endpoints, e.g. "Free to Churned". */
  linkJoiner: string;
  /** Word in shares such as "46% of signups". */
  of: string;
  /** Keyboard hint appended to the plot's accessible name. */
  keyboardHint: string;
}

export const DEFAULT_LABELS: SankeyLabels = {
  flow: "Flow",
  from: "From",
  to: "To",
  value: "Value",
  shareOfSource: "Share of source",
  toPrefix: "to",
  linkJoiner: "to",
  of: "of",
  keyboardHint: "Arrow keys move between stages and nodes, Escape clears.",
};

export interface SankeyFlowProps {
  nodes: SankeyNode[];
  links: SankeyLink[];
  /** Names the chart for assistive technology. */
  label: string;
  /** Stage names printed above each column. */
  columns?: string[];
  /** Unit after values in the tooltip and table, such as "people". */
  unit?: string;
  /** What the first column adds up to, used in shares. */
  totalLabel?: string;
  formatValue?: (value: number) => string;
  /** Plot height in pixels. The upright layout uses at least 480. */
  height?: number;
  /** Controlled particles along the ribbons. */
  particles?: boolean;
  defaultParticles?: boolean;
  onParticlesChange?: (on: boolean) => void;
  /** Shows the Flow toggle under the plot. */
  particleToggle?: boolean;
  emptyLabel?: string;
  labels?: Partial<SankeyLabels>;
  ref?: Ref<HTMLElement>;
  className?: string;
}
