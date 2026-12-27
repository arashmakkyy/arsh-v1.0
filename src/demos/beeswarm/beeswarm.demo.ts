import type { DemoEntry } from "../registry";
import { BeeswarmDemo } from "./BeeswarmDemo";

export const demo: DemoEntry = {
  id: "beeswarm",
  title: "Beeswarm",
  kind: "component",
  tier: "pro",
  Component: BeeswarmDemo,
};
