import type { DemoEntry } from "../registry";
import { MrrWaterfallDemo } from "./MrrWaterfallDemo";

export const demo: DemoEntry = {
  id: "mrr-waterfall",
  title: "MRR Waterfall",
  kind: "block",
  tier: "pro",
  Component: MrrWaterfallDemo,
};
