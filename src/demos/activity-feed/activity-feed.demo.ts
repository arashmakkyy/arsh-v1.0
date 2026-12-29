import type { DemoEntry } from "../registry";
import { ActivityFeedDemo } from "./ActivityFeedDemo";

export const demo: DemoEntry = {
  id: "activity-feed",
  title: "Activity Feed",
  kind: "block",
  tier: "pro",
  Component: ActivityFeedDemo,
};
