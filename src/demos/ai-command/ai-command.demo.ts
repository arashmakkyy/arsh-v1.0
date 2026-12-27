import type { DemoEntry } from "../registry";
import { AiCommandDemo } from "./AiCommandDemo";

export const demo: DemoEntry = {
  id: "ai-command",
  title: "AI Command",
  kind: "component",
  tier: "pro",
  Component: AiCommandDemo,
};
