import type { DemoEntry } from "../registry";
import { BranchGraphDemo } from "./BranchGraphDemo";

export const demo: DemoEntry = {
  id: "branch-graph",
  title: "Branch graph",
  kind: "component",
  tier: "pro",
  Component: BranchGraphDemo,
};
