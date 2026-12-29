export interface SunburstNode {
  id: string;
  label: string;
  value?: number;
  children?: SunburstNode[];
}

export interface SunburstLabels {
  groups: string;
  ofTotal: string;
  zoomIn: string;
  path: string;
  value: string;
  shareOfParent: string;
  instructions: string;
}

export const DEFAULT_LABELS: SunburstLabels = {
  groups: "groups",
  ofTotal: "of total",
  zoomIn: "Zoom in",
  path: "Path",
  value: "Value",
  shareOfParent: "Share of parent",
  instructions:
    "Use the left and right arrow keys to move between sibling segments, down for the first child, up for the parent, Enter to zoom in, and Escape to zoom out.",
};

export interface SunburstProps {
  data: SunburstNode;
  label: string;
  formatValue?: (value: number) => string;
  depth?: number;
  size?: number;
  focus?: string;
  defaultFocus?: string;
  onFocusChange?: (id: string) => void;
  legend?: boolean;
  emptyLabel?: string;
  labels?: Partial<SunburstLabels>;
  className?: string;
}
