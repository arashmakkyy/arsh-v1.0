import type { DemoEntry } from "../registry";
import { GhostTextDemo } from "./GhostTextDemo";

export const demo: DemoEntry = {
  id: "ghost-text",
  title: "Ghost Text",
  kind: "component",
  tier: "pro",
  Component: GhostTextDemo,
};
