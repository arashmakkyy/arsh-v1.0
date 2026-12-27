import type { DemoEntry } from "../registry";
import { AgentStatusDemo } from "./AgentStatusDemo";

export const demo: DemoEntry = {
  id: "agent-status",
  title: "Agent Status",
  kind: "component",
  tier: "pro",
  Component: AgentStatusDemo,
};
