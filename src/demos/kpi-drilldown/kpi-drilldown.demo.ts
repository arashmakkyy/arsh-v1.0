import type { DemoEntry } from "../registry";
import { KpiDrilldownDemo } from "./KpiDrilldownDemo";

export const demo: DemoEntry = {
  id: "kpi-drilldown",
  title: "KPI Drilldown",
  kind: "block",
  tier: "pro",
  Component: KpiDrilldownDemo,
};
