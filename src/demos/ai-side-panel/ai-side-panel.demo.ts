import type { DemoEntry } from "../registry";
import { AiSidePanelDemo } from "./AiSidePanelDemo";

export const demo: DemoEntry = {
  id: "ai-side-panel",
  title: "AI Side Panel",
  kind: "block",
  tier: "pro",
  Component: AiSidePanelDemo,
};
