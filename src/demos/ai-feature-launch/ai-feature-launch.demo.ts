import type { DemoEntry } from "../registry";
import { AiFeatureLaunchDemo } from "./AiFeatureLaunchDemo";

export const demo: DemoEntry = {
  id: "ai-feature-launch",
  title: "AI Feature Launch",
  kind: "block",
  tier: "pro",
  Component: AiFeatureLaunchDemo,
};
