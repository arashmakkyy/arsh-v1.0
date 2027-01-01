import type { DemoEntry } from "../registry";
import { SpoilerDustDemo } from "./SpoilerDustDemo";

export const demo: DemoEntry = {
  id: "spoiler-dust",
  title: "Spoiler Dust",
  kind: "component",
  tier: "pro",
  Component: SpoilerDustDemo,
};
