import type { DemoEntry } from "../registry";
import { VectorSearchDemo } from "./VectorSearchDemo";

export const demo: DemoEntry = {
  id: "vector-search",
  title: "Vector Search",
  kind: "component",
  tier: "pro",
  Component: VectorSearchDemo,
};
