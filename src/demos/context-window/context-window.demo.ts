import type { DemoEntry } from "../registry";
import { ContextWindowDemo } from "./ContextWindowDemo";

export const demo: DemoEntry = {
  id: "context-window",
  title: "Context Window",
  kind: "component",
  tier: "pro",
  Component: ContextWindowDemo,
};
