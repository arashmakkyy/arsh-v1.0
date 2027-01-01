import type { DemoEntry } from "../registry";
import { MetricsDashboardDemo } from "./MetricsDashboardDemo";

export const demo: DemoEntry = {
  id: "metrics-dashboard",
  title: "Metrics Dashboard",
  kind: "screen",
  tier: "pro",
  Component: MetricsDashboardDemo,
};
