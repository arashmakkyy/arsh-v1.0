import type { DemoEntry } from "../registry";
import { StarterPromptsDemo } from "./StarterPromptsDemo";

export const demo: DemoEntry = {
  id: "starter-prompts",
  title: "Starter Prompts",
  kind: "component",
  tier: "pro",
  Component: StarterPromptsDemo,
};
