import type { DemoEntry } from "../registry";
import { UptimeStatusDemo } from "./UptimeStatusDemo";

export const demo: DemoEntry = {
  id: "uptime-status",
  title: "Uptime Status",
  kind: "block",
  tier: "pro",
  Component: UptimeStatusDemo,
};
