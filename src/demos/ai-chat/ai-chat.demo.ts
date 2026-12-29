import type { DemoEntry } from "../registry";
import { AiChatDemo } from "./AiChatDemo";

export const demo: DemoEntry = {
  id: "ai-chat",
  title: "AI Chat",
  kind: "block",
  tier: "pro",
  Component: AiChatDemo,
};
