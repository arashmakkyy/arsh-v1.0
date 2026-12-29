import type { DemoEntry } from "../registry";
import { DotGridDemo } from "./DotGridDemo";

export const demo: DemoEntry = {
  id: "dot-grid",
  title: "Dot grid",
  kind: "component",
  tier: "pro",
  Component: DotGridDemo,
};
