import type { DemoEntry } from "../registry";
import { RevenueExplorerDemo } from "./RevenueExplorerDemo";

export const demo: DemoEntry = {
  id: "revenue-explorer",
  title: "Revenue Explorer",
  kind: "block",
  tier: "pro",
  Component: RevenueExplorerDemo,
};
