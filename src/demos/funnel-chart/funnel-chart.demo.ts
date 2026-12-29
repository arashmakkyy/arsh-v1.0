import type { DemoEntry } from "../registry";
import { FunnelChartDemo } from "./FunnelChartDemo";

export const demo: DemoEntry = {
  id: "funnel-chart",
  title: "Funnel chart",
  kind: "component",
  tier: "pro",
  Component: FunnelChartDemo,
};
