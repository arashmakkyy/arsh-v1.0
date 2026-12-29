import type { DemoEntry } from "../registry";
import { SankeyFlowDemo } from "./SankeyFlowDemo";

export const demo: DemoEntry = {
  id: "sankey-flow",
  title: "Sankey flow",
  kind: "component",
  tier: "pro",
  Component: SankeyFlowDemo,
};
