import type { DemoEntry } from "../registry";
import { MetricTickerDemo } from "./MetricTickerDemo";

export const demo: DemoEntry = {
  id: "metric-ticker",
  title: "Metric ticker",
  kind: "component",
  tier: "pro",
  Component: MetricTickerDemo,
};
