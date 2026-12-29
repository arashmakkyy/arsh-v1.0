import type { DemoEntry } from "../registry";
import { InkFluidDemo } from "./InkFluidDemo";

export const demo: DemoEntry = {
  id: "ink-fluid",
  title: "Ink fluid",
  kind: "component",
  tier: "pro",
  Component: InkFluidDemo,
};
