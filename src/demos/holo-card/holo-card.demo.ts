import type { DemoEntry } from "../registry";
import { HoloCardDemo } from "./HoloCardDemo";

export const demo: DemoEntry = {
  id: "holo-card",
  title: "Holo card",
  kind: "component",
  tier: "pro",
  Component: HoloCardDemo,
};
