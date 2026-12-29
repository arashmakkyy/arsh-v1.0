import type { DemoEntry } from "../registry";
import { DockDemo } from "./DockDemo";

export const demo: DemoEntry = {
  id: "dock",
  title: "Dock",
  kind: "component",
  tier: "pro",
  Component: DockDemo,
};
