import type { DemoEntry } from "../registry";
import { ResearchRunDemo } from "./ResearchRunDemo";

export const demo: DemoEntry = {
  id: "research-run",
  title: "Research Run",
  kind: "block",
  tier: "pro",
  Component: ResearchRunDemo,
};
