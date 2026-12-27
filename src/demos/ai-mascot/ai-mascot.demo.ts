import type { DemoEntry } from "../registry";
import { AiMascotDemo } from "./AiMascotDemo";

export const demo: DemoEntry = {
  id: "ai-mascot",
  title: "AI Mascot",
  kind: "component",
  tier: "pro",
  Component: AiMascotDemo,
};
