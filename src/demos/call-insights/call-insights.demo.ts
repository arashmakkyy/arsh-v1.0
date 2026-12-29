import type { DemoEntry } from "../registry";
import { CallInsightsDemo } from "./CallInsightsDemo";

export const demo: DemoEntry = {
  id: "call-insights",
  title: "Call Insights",
  kind: "block",
  tier: "pro",
  Component: CallInsightsDemo,
};
