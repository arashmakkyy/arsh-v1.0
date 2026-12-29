import type { DemoEntry } from "../registry";
import { ReasoningTreeDemo } from "./ReasoningTreeDemo";

export const demo: DemoEntry = {
  id: "reasoning-tree",
  title: "Reasoning Tree",
  kind: "component",
  tier: "pro",
  Component: ReasoningTreeDemo,
};
