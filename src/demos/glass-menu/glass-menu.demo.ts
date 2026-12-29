import type { DemoEntry } from "../registry";
import { GlassMenuDemo } from "./GlassMenuDemo";

export const demo: DemoEntry = {
  id: "glass-menu",
  title: "Glass Menu",
  kind: "component",
  tier: "pro",
  Component: GlassMenuDemo,
};
