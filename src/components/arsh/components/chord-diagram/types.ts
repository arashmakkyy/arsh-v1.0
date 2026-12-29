export interface ChordGroup {
  id: string;
  label: string;
  /** Category id; groups sharing a category share a series hue. */
  category?: string;
}

export interface ChordCategory {
  id: string;
  label: string;
}

export interface ChordDiagramProps {
  /** The groups around the ring, in order. A stable id keeps each arc across datasets. */
  groups: ChordGroup[];
  /** Square matrix of flows: matrix[i][j] is the flow from groups[i] to groups[j]. The diagonal is ignored. */
  matrix: number[][];
  /** What flows. Names the chart for assistive technology. */
  label: string;
  /** Names and order of the categories. The first four take the series hues and a legend names them. */
  categories?: ChordCategory[];
  /** Formats flows and totals. */
  formatValue?: (value: number) => string;
  /** Largest diameter in pixels. The ring is redrawn at the rendered size on narrow screens. */
  size?: number;
  /** Controlled id of the isolated group. */
  active?: string | null;
  /** Initial isolated group when uncontrolled. */
  defaultActive?: string | null;
  /** Called when a group is isolated or released. */
  onActiveChange?: (id: string | null) => void;
  /** Shows groups with what each sends. Rows isolate on hover, focus, and click. */
  legend?: boolean;
  /** Shown when every flow is zero. */
  emptyLabel?: string;
  /** Extra class on the root figure. */
  className?: string;
}
