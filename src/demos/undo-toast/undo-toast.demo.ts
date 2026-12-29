import type { DemoEntry } from "../registry";
import { UndoToastDemo } from "./UndoToastDemo";

export const demo: DemoEntry = {
  id: "undo-toast",
  title: "Undo Toast",
  kind: "component",
  tier: "pro",
  Component: UndoToastDemo,
};
