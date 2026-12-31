import type { DemoEntry } from "../registry";
import { PivotBuilderDemo } from "./PivotBuilderDemo";

export const demo: DemoEntry = {
  id: "pivot-builder",
  title: "Pivot Builder",
  kind: "block",
  tier: "pro",
  Component: PivotBuilderDemo,
};
