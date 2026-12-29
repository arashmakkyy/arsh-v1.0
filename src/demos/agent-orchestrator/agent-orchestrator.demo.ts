import type { DemoEntry } from "../registry";
import { AgentOrchestratorDemo } from "./AgentOrchestratorDemo";

export const demo: DemoEntry = {
  id: "agent-orchestrator",
  title: "Agent Orchestrator",
  kind: "block",
  tier: "pro",
  Component: AgentOrchestratorDemo,
};
