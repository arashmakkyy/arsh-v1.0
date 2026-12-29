import type { DemoEntry } from "../registry";
import { EnrichColumnDemo } from "./EnrichColumnDemo";

export const demo: DemoEntry = {
  id: "enrich-column",
  title: "Enrich column",
  kind: "component",
  tier: "pro",
  Component: EnrichColumnDemo,
};
