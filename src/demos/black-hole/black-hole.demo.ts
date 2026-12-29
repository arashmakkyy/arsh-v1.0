import type { DemoEntry } from "../registry";
import { BlackHoleDemo } from "./BlackHoleDemo";

export const demo: DemoEntry = {
  id: "black-hole",
  title: "Black hole",
  kind: "component",
  tier: "pro",
  Component: BlackHoleDemo,
};
