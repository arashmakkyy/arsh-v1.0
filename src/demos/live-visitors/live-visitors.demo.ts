import type { DemoEntry } from "../registry";
import { LiveVisitorsDemo } from "./LiveVisitorsDemo";

export const demo: DemoEntry = {
  id: "live-visitors",
  title: "Live visitors",
  kind: "component",
  tier: "pro",
  Component: LiveVisitorsDemo,
};
