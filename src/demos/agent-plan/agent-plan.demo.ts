import type { DemoEntry } from "../registry";
import { AgentPlanDemo } from "./AgentPlanDemo";

export const demo: DemoEntry = {
  id: "agent-plan",
  title: "Agent Plan",
  kind: "component",
  tier: "pro",
  Component: AgentPlanDemo,
};
