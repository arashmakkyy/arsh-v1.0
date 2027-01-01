import type { DemoEntry } from "../registry";
import { CoverFlowDemo } from "./CoverFlowDemo";

export const demo: DemoEntry = {
  id: "cover-flow",
  title: "Cover flow",
  kind: "component",
  tier: "pro",
  Component: CoverFlowDemo,
};
