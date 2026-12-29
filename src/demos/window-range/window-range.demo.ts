import type { DemoEntry } from "../registry";
import { WindowRangeDemo } from "./WindowRangeDemo";

export const demo: DemoEntry = {
  id: "window-range",
  title: "Window range",
  kind: "component",
  tier: "pro",
  Component: WindowRangeDemo,
};
