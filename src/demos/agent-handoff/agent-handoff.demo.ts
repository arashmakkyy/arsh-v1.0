import type { DemoEntry } from "../registry";
import { AgentHandoffDemo } from "./AgentHandoffDemo";

export const demo: DemoEntry = {
  id: "agent-handoff",
  title: "Agent Handoff",
  kind: "component",
  tier: "pro",
  Component: AgentHandoffDemo,
};
