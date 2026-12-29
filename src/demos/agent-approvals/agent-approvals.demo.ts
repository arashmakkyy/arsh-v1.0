import type { DemoEntry } from "../registry";
import { AgentApprovalsDemo } from "./AgentApprovalsDemo";

export const demo: DemoEntry = {
  id: "agent-approvals",
  title: "Agent Approvals",
  kind: "block",
  tier: "pro",
  Component: AgentApprovalsDemo,
};
