import type { DemoEntry } from "../registry";
import { SettingsCommandDemo } from "./SettingsCommandDemo";

export const demo: DemoEntry = {
  id: "settings-command",
  title: "Settings Command",
  kind: "block",
  tier: "pro",
  Component: SettingsCommandDemo,
};
