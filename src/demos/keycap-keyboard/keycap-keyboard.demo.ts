import type { DemoEntry } from "../registry";
import { KeycapKeyboardDemo } from "./KeycapKeyboardDemo";

export const demo: DemoEntry = {
  id: "keycap-keyboard",
  title: "Keycap keyboard",
  kind: "component",
  tier: "pro",
  Component: KeycapKeyboardDemo,
};
