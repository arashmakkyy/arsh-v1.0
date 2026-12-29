import type { DemoEntry } from "../registry";
import { InfiniteMoodboardDemo } from "./InfiniteMoodboardDemo";

export const demo: DemoEntry = {
  id: "infinite-moodboard",
  title: "Infinite moodboard",
  kind: "component",
  tier: "pro",
  Component: InfiniteMoodboardDemo,
};
