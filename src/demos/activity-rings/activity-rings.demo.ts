import type { DemoEntry } from "../registry";
import { ActivityRingsDemo } from "./ActivityRingsDemo";

export const demo: DemoEntry = {
  id: "activity-rings",
  title: "Activity Rings",
  kind: "component",
  tier: "pro",
  Component: ActivityRingsDemo,
};
