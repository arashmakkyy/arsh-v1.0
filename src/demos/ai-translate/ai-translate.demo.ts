import type { DemoEntry } from "../registry";
import { AiTranslateDemo } from "./AiTranslateDemo";

export const demo: DemoEntry = {
  id: "ai-translate",
  title: "AI Translate",
  kind: "component",
  tier: "pro",
  Component: AiTranslateDemo,
};
