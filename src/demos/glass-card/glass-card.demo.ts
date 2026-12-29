import type { DemoEntry } from "../registry";
import { GlassCardDemo } from "./GlassCardDemo";

export const demo: DemoEntry = {
  id: "glass-card",
  title: "Glass card",
  kind: "component",
  tier: "pro",
  Component: GlassCardDemo,
};
