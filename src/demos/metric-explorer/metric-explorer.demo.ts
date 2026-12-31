import type { DemoEntry } from "../registry";
import { MetricExplorerDemo } from "./MetricExplorerDemo";

export const demo: DemoEntry = {
  id: "metric-explorer",
  title: "Metric Explorer",
  kind: "block",
  tier: "pro",
  Component: MetricExplorerDemo,
};
