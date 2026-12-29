import type { DemoEntry } from "../registry";
import { GhostMascotDemo } from "./GhostMascotDemo";

export const demo: DemoEntry = {
  id: "ghost-mascot",
  title: "Ghost Mascot",
  kind: "component",
  tier: "pro",
  Component: GhostMascotDemo,
};
