import type { DemoEntry } from "../registry";
import { DataGridDemo } from "./DataGridDemo";

export const demo: DemoEntry = {
  id: "data-grid",
  title: "Data grid",
  kind: "component",
  tier: "pro",
  Component: DataGridDemo,
};
