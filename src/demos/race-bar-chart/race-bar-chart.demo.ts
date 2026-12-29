import type { DemoEntry } from "../registry";
import { RaceBarChartDemo } from "./RaceBarChartDemo";

export const demo: DemoEntry = {
  id: "race-bar-chart",
  title: "Race bar chart",
  kind: "component",
  tier: "pro",
  Component: RaceBarChartDemo,
};
