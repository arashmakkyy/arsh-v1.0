import type { DemoEntry } from "../registry";
import { WeekCalendarDemo } from "./WeekCalendarDemo";

export const demo: DemoEntry = {
  id: "week-calendar",
  title: "Week Calendar",
  kind: "screen",
  tier: "pro",
  Component: WeekCalendarDemo,
};
