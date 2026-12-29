import type { DemoEntry } from "../registry";
import { PresenceStackDemo } from "./PresenceStackDemo";

export const demo: DemoEntry = {
  id: "presence-stack",
  title: "Presence Stack",
  kind: "component",
  tier: "pro",
  Component: PresenceStackDemo,
};
