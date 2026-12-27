import type { DemoEntry } from "../registry";
import { HelpCenterDemo } from "./HelpCenterDemo";

export const demo: DemoEntry = {
  id: "help-center",
  title: "Help Center",
  kind: "screen",
  tier: "pro",
  Component: HelpCenterDemo,
};
