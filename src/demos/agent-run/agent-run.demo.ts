import type { DemoEntry } from "../registry";
import { AgentRunDemo } from "./AgentRunDemo";

export const demo: DemoEntry = {
  id: "agent-run",
  title: "Agent Run",
  kind: "block",
  tier: "pro",
  Component: AgentRunDemo,
};
