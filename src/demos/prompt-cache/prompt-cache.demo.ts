import type { DemoEntry } from "../registry";
import { PromptCacheDemo } from "./PromptCacheDemo";

export const demo: DemoEntry = {
  id: "prompt-cache",
  title: "Prompt Cache",
  kind: "component",
  tier: "pro",
  Component: PromptCacheDemo,
};
