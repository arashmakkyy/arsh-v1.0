import type { DemoEntry } from "../registry";
import { AgentBuilderDemo } from "./AgentBuilderDemo";

export const demo: DemoEntry = {
  id: "agent-builder",
  title: "Agent Builder",
  kind: "block",
  tier: "pro",
  Component: AgentBuilderDemo,
};
