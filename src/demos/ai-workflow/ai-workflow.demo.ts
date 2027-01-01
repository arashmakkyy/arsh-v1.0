import type { DemoEntry } from "../registry";
import { AiWorkflowDemo } from "./AiWorkflowDemo";

export const demo: DemoEntry = {
  id: "ai-workflow",
  title: "AI workflow",
  kind: "component",
  tier: "pro",
  Component: AiWorkflowDemo,
};
