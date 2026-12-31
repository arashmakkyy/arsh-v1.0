export type Agg = "sum" | "average" | "count" | "distinct" | "percent";
export type Lane = "filters" | "columns" | "rows" | "values";

export interface PivotField {
  id: string;
  label: string;
  kind: "dimension" | "measure";
  values?: string[];
  format?: "currency" | "number" | "percent" | "text";
  aggs?: Agg[];
}

export interface PivotChip {
  id: string;
  field: string;
  agg?: Agg;
  heat?: boolean;
}

export interface PivotLayout {
  filters: PivotChip[];
  columns: PivotChip[];
  rows: PivotChip[];
  values: PivotChip[];
}

export type PivotRecord = Record<string, string | number>;
export type PivotExclusions = Record<string, string[]>;

export interface PivotBuilderProps {
  records?: PivotRecord[];
  fields?: PivotField[];
  defaultLayout?: PivotLayout;
  defaultExclusions?: PivotExclusions;
  title?: string;
  description?: string;
  fileName?: string;
  onLayoutChange?: (layout: PivotLayout) => void;
  className?: string;
}

export const AGG_LABELS: Record<Agg, string> = {
  sum: "Sum",
  average: "Average",
  count: "Count",
  distinct: "Distinct",
  percent: "% of total",
};
