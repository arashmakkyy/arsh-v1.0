import type { DemoEntry } from "../registry";
import { SpendAlertDemo } from "./SpendAlertDemo";

export const demo: DemoEntry = {
  id: "spend-alert",
  title: "Spend Alert",
  kind: "block",
  tier: "pro",
  Component: SpendAlertDemo,
};
