import type { DemoEntry } from "../registry";
import { AgentLoopDemo } from "./AgentLoopDemo";

export const demo: DemoEntry = {
  id: "agent-loop",
  title: "Agent Loop",
  kind: "component",
  tier: "pro",
  Component: AgentLoopDemo,
};
