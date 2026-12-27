import type { DemoEntry } from "../registry";
import { AiSparkDemo } from "./AiSparkDemo";

export const demo: DemoEntry = {
  id: "ai-spark",
  title: "AI spark",
  kind: "component",
  tier: "pro",
  Component: AiSparkDemo,
};
