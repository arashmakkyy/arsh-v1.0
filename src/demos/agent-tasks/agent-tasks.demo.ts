import type { DemoEntry } from "../registry";
import { AgentTasksDemo } from "./AgentTasksDemo";

export const demo: DemoEntry = {
  id: "agent-tasks",
  title: "Agent Tasks",
  kind: "block",
  tier: "pro",
  Component: AgentTasksDemo,
};
