export interface BeeswarmDatum {
  id: string;
  label: string;
  category: string;
  values: Record<string, number>;
  groups?: Record<string, string>;
}

export interface BeeswarmMetric {
  key: string;
  label: string;
  scale?: "linear" | "log";
  format?: (value: number) => string;
  formatTick?: (value: number) => string;
}

export interface BeeswarmCategory {
  key: string;
  label: string;
  color?: string;
}

export interface BeeswarmLabels {
  items: string;
  selected: string;
  name: string;
  category: string;
}

export const DEFAULT_LABELS: BeeswarmLabels = {
  items: "items",
  selected: "selected",
  name: "Name",
  category: "Category",
};

export interface BeeswarmProps {
  data: BeeswarmDatum[];
  metrics: BeeswarmMetric[];
  metric: string;
  categories: BeeswarmCategory[];
  groupBy?: string | null;
  groupOrder?: Record<string, string[]>;
  label: string;
  brush?: [number, number] | null;
  defaultBrush?: [number, number] | null;
  onBrushChange?: (range: [number, number] | null, selected: BeeswarmDatum[]) => void;
  hiddenCategories?: string[];
  defaultHiddenCategories?: string[];
  onHiddenCategoriesChange?: (hidden: string[]) => void;
  summarize?: (items: BeeswarmDatum[], brushed: BeeswarmDatum[] | null) => string;
  height?: number;
  emptyLabel?: string;
  labels?: Partial<BeeswarmLabels>;
  className?: string;
}
