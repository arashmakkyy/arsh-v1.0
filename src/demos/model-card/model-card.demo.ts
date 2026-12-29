import type { DemoEntry } from "../registry";
import { ModelCardDemo } from "./ModelCardDemo";

export const demo: DemoEntry = {
  id: "model-card",
  title: "Model Card",
  kind: "component",
  tier: "pro",
  Component: ModelCardDemo,
};
