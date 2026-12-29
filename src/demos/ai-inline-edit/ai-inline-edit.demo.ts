import type { DemoEntry } from "../registry";
import { AiInlineEditDemo } from "./AiInlineEditDemo";

export const demo: DemoEntry = {
  id: "ai-inline-edit",
  title: "AI Inline Edit",
  kind: "block",
  tier: "pro",
  Component: AiInlineEditDemo,
};
