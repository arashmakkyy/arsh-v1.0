import type { DemoEntry } from "../registry";
import { PadlockToggleDemo } from "./PadlockToggleDemo";

export const demo: DemoEntry = {
  id: "padlock-toggle",
  title: "Padlock toggle",
  kind: "component",
  tier: "pro",
  Component: PadlockToggleDemo,
};
