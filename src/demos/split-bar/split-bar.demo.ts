import type { DemoEntry } from "../registry";
import { SplitBarDemo } from "./SplitBarDemo";

export const demo: DemoEntry = {
  id: "split-bar",
  title: "Split bar",
  kind: "component",
  tier: "pro",
  Component: SplitBarDemo,
};
