import type { DemoEntry } from "../registry";
import { MonthCalendarDemo } from "./MonthCalendarDemo";

export const demo: DemoEntry = {
  id: "month-calendar",
  title: "Month Calendar",
  kind: "screen",
  tier: "pro",
  Component: MonthCalendarDemo,
};
