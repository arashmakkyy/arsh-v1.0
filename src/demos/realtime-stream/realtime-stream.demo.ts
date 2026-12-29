import type { DemoEntry } from "../registry";
import { RealtimeStreamDemo } from "./RealtimeStreamDemo";

export const demo: DemoEntry = {
  id: "realtime-stream",
  title: "Realtime stream",
  kind: "component",
  tier: "pro",
  Component: RealtimeStreamDemo,
};
