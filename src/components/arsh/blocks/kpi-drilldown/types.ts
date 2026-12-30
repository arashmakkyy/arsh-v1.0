export type KpiFormat = "eur-k" | "eur" | "count" | "percent";
export type KpiKind = "total" | "rate";
export type KpiRange = "7" | "30" | "90";

export interface BreakdownRow {
  label: string;
  /** Share of the metric (or of accounts, for rate metrics), in percent. */
  share: number;
  /** Explicit value for rate metrics; totals derive it from the share. */
  value?: number;
  /** Change versus the previous period: percent, or points for rates. */
  change: number;
}

export interface Kpi {
  id: string;
  label: string;
  format: KpiFormat;
  kind: KpiKind;
  lowerIsBetter?: boolean;
  description: string;
  /** Daily values, oldest first; the last value is the current one. */
  series: number[];
  breakdowns: Record<string, BreakdownRow[]>;
}

export interface BreakdownDimension {
  value: string;
  label: string;
}

export interface KpiDrilldownProps {
  kpis?: Kpi[];
  dimensions?: BreakdownDimension[];
  /** ISO date of the last value in every series. */
  end?: string;
  defaultRange?: KpiRange;
  /** Controlled open metric id, or null for the grid. */
  selected?: string | null;
  onSelectedChange?: (id: string | null) => void;
  title?: string;
  className?: string;
}
