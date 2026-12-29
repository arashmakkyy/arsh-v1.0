import type { DemoEntry } from "../registry";
import { GlassSegmentedDemo } from "./GlassSegmentedDemo";

export const demo: DemoEntry = {
  id: "glass-segmented",
  title: "Glass Segmented",
  kind: "component",
  tier: "pro",
  Component: GlassSegmentedDemo,
};
