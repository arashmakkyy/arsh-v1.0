import type { DemoEntry } from "../registry";
import { UsageForecastDemo } from "./UsageForecastDemo";

export const demo: DemoEntry = {
  id: "usage-forecast",
  title: "Usage Forecast",
  kind: "block",
  tier: "pro",
  Component: UsageForecastDemo,
};
