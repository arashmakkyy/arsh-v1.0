import type { DemoEntry } from "../registry";
import { DataFlowDemo } from "./DataFlowDemo";

export const demo: DemoEntry = {
  id: "data-flow",
  title: "Data Flow",
  kind: "component",
  tier: "pro",
  Component: DataFlowDemo,
};
