import type { DemoEntry } from "../registry";
import { GoalTrackerDemo } from "./GoalTrackerDemo";

export const demo: DemoEntry = {
  id: "goal-tracker",
  title: "Goal Tracker",
  kind: "block",
  tier: "pro",
  Component: GoalTrackerDemo,
};
