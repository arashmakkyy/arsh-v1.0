import type { DemoEntry } from "../registry";
import { AiComposerDemo } from "./AiComposerDemo";

export const demo: DemoEntry = {
  id: "ai-composer",
  title: "AI Composer",
  kind: "block",
  tier: "pro",
  Component: AiComposerDemo,
};
