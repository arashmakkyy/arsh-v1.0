import type { DemoEntry } from "../registry";
import { ShareAccessDemo } from "./ShareAccessDemo";

export const demo: DemoEntry = {
  id: "share-access",
  title: "Share Access",
  kind: "component",
  tier: "pro",
  Component: ShareAccessDemo,
};
