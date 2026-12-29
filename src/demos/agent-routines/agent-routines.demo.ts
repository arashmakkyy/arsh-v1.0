import type { DemoEntry } from "../registry";
import { AgentRoutinesDemo } from "./AgentRoutinesDemo";

export const demo: DemoEntry = {
  id: "agent-routines",
  title: "Agent Routines",
  kind: "block",
  tier: "pro",
  Component: AgentRoutinesDemo,
};
