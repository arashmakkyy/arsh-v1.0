import type { DemoEntry } from "../registry";
import { ReasoningBlockDemo } from "./ReasoningBlockDemo";

export const demo: DemoEntry = {
  id: "reasoning-block",
  title: "Reasoning Block",
  kind: "component",
  tier: "pro",
  Component: ReasoningBlockDemo,
};
