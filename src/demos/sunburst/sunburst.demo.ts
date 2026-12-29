import type { DemoEntry } from "../registry";
import { SunburstDemo } from "./SunburstDemo";

export const demo: DemoEntry = {
  id: "sunburst",
  title: "Sunburst",
  kind: "component",
  tier: "pro",
  Component: SunburstDemo,
};
