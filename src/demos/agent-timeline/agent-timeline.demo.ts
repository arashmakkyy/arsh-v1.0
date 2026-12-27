import type { DemoEntry } from "../registry";
import { AgentTimelineDemo } from "./AgentTimelineDemo";

export const demo: DemoEntry = {
  id: "agent-timeline",
  title: "Agent Timeline",
  kind: "component",
  tier: "pro",
  Component: AgentTimelineDemo,
};
