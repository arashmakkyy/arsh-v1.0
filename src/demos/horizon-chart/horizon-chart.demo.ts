import type { DemoEntry } from "../registry";
import { HorizonChartDemo } from "./HorizonChartDemo";

export const demo: DemoEntry = {
  id: "horizon-chart",
  title: "Horizon Chart",
  kind: "block",
  tier: "pro",
  Component: HorizonChartDemo,
};
