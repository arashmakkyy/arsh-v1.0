import type { DemoEntry } from "../registry";
import { AgentCursorDemo } from "./AgentCursorDemo";

export const demo: DemoEntry = {
  id: "agent-cursor",
  title: "Agent Cursor",
  kind: "component",
  tier: "pro",
  Component: AgentCursorDemo,
};
