import type { DemoEntry } from "../registry";
import { AiAnswerDemo } from "./AiAnswerDemo";

export const demo: DemoEntry = {
  id: "ai-answer",
  title: "AI Answer",
  kind: "block",
  tier: "pro",
  Component: AiAnswerDemo,
};
