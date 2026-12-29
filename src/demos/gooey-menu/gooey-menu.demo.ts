import type { DemoEntry } from "../registry";
import { GooeyMenuDemo } from "./GooeyMenuDemo";

export const demo: DemoEntry = {
  id: "gooey-menu",
  title: "Gooey menu",
  kind: "component",
  tier: "pro",
  Component: GooeyMenuDemo,
};
