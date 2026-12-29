import type { DemoEntry } from "../registry";
import { RadarChartDemo } from "./RadarChartDemo";

export const demo: DemoEntry = {
  id: "radar-chart",
  title: "Radar chart",
  kind: "component",
  tier: "pro",
  Component: RadarChartDemo,
};
