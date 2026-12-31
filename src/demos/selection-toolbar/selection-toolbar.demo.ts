import type { DemoEntry } from "../registry";
import { SelectionToolbarDemo } from "./SelectionToolbarDemo";

export const demo: DemoEntry = {
  id: "selection-toolbar",
  title: "Selection Toolbar",
  kind: "block",
  tier: "pro",
  Component: SelectionToolbarDemo,
};
