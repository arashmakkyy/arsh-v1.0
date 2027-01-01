import type { DemoEntry } from "../registry";
import { SupportWidgetDemo } from "./SupportWidgetDemo";

export const demo: DemoEntry = {
  id: "support-widget",
  title: "Support Widget",
  kind: "block",
  tier: "pro",
  Component: SupportWidgetDemo,
};
