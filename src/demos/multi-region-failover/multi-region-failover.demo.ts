import type { DemoEntry } from "../registry";
import { MultiRegionFailoverDemo } from "./MultiRegionFailoverDemo";

export const demo: DemoEntry = {
  id: "multi-region-failover",
  title: "Multi-region Failover",
  kind: "component",
  tier: "pro",
  Component: MultiRegionFailoverDemo,
};
