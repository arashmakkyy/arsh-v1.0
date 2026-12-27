import type { LineChartDatum } from "../../components/line-chart";

/** Public types for the centered (Lumen) hero variant's dashboard data. Sample data lives in the demo fixture. */

export type LumenRange = "30d" | "90d" | "12m";

export interface LumenRangeOption {
  value: LumenRange;
  label: string;
}

export interface LumenKpi {
  id: string;
  label: string;
  tone: "accent" | "success" | "warning" | "danger";
  byRange: Record<LumenRange, { value: string; change: string; data: number[] }>;
}

export interface LumenMover {
  name: string;
  logo: string;
  /** Mono marks draw in the text color through a mask; color marks keep their own colors. */
  mono?: boolean;
  change: string;
  amount: number;
}

export interface LumenInsight {
  lead: string;
  rest: string;
}

export interface LumenUser {
  name: string;
  role?: string;
  avatar?: string;
}

/** Content for the dashboard shown in the centered hero variant. */
export interface LumenData {
  ranges?: LumenRangeOption[];
  series?: Partial<Record<LumenRange, LineChartDatum[]>>;
  kpis?: LumenKpi[];
  movers?: LumenMover[];
  insight?: Partial<Record<LumenRange, LumenInsight>>;
  user?: LumenUser;
}
