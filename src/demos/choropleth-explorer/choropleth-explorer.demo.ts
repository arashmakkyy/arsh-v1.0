import type { DemoEntry } from "../registry";
import { ChoroplethExplorerDemo } from "./ChoroplethExplorerDemo";

export const demo: DemoEntry = {
  id: "choropleth-explorer",
  title: "Choropleth Explorer",
  kind: "block",
  tier: "pro",
  Component: ChoroplethExplorerDemo,
};
