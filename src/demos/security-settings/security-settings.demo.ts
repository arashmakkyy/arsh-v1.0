import type { DemoEntry } from "../registry";
import { SecuritySettingsDemo } from "./SecuritySettingsDemo";

export const demo: DemoEntry = {
  id: "security-settings",
  title: "Security Settings",
  kind: "block",
  tier: "pro",
  Component: SecuritySettingsDemo,
};
