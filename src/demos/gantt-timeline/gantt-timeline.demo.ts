import type { DemoEntry } from "../registry";
import { GanttTimelineDemo } from "./GanttTimelineDemo";

export const demo: DemoEntry = {
  id: "gantt-timeline",
  title: "Gantt Timeline",
  kind: "screen",
  tier: "pro",
  Component: GanttTimelineDemo,
};
