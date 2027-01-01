import type { DemoEntry } from "../registry";
import { SmartSchedulerDemo } from "./SmartSchedulerDemo";

export const demo: DemoEntry = {
  id: "smart-scheduler",
  title: "Smart Scheduler",
  kind: "block",
  tier: "pro",
  Component: SmartSchedulerDemo,
};
