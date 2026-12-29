import type { DemoEntry } from "../registry";
import { TimeDialDemo } from "./TimeDialDemo";

export const demo: DemoEntry = {
  id: "time-dial",
  title: "Time dial",
  kind: "component",
  tier: "pro",
  Component: TimeDialDemo,
};
