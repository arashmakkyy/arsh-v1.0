import type { DemoEntry } from "../registry";
import { LensRangeDemo } from "./LensRangeDemo";

export const demo: DemoEntry = {
  id: "lens-range",
  title: "Lens range",
  kind: "component",
  tier: "pro",
  Component: LensRangeDemo,
};
