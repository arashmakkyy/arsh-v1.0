import type { DemoEntry } from "../registry";
import { ShareSheetDemo } from "./ShareSheetDemo";

export const demo: DemoEntry = {
  id: "share-sheet",
  title: "Share Sheet",
  kind: "component",
  tier: "pro",
  Component: ShareSheetDemo,
};
