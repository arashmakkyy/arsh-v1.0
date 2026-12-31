import type { DemoEntry } from "../registry";
import { ModelArenaDemo } from "./ModelArenaDemo";

export const demo: DemoEntry = {
  id: "model-arena",
  title: "Model Arena",
  kind: "block",
  tier: "pro",
  Component: ModelArenaDemo,
};
