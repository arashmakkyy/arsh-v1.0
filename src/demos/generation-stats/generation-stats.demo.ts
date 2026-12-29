import type { DemoEntry } from "../registry";
import { GenerationStatsDemo } from "./GenerationStatsDemo";

export const demo: DemoEntry = {
  id: "generation-stats",
  title: "Generation Stats",
  kind: "component",
  tier: "pro",
  Component: GenerationStatsDemo,
};
