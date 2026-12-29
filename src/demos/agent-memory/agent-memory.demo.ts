import type { DemoEntry } from "../registry";
import { AgentMemoryDemo } from "./AgentMemoryDemo";

export const demo: DemoEntry = {
  id: "agent-memory",
  title: "Agent Memory",
  kind: "block",
  tier: "pro",
  Component: AgentMemoryDemo,
};
