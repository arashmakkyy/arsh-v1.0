import type { DemoEntry } from "../registry";
import { ToolCallDemo } from "./ToolCallDemo";

export const demo: DemoEntry = {
  id: "tool-call",
  title: "Tool Call",
  kind: "component",
  tier: "pro",
  Component: ToolCallDemo,
};
