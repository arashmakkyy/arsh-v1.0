import type { DemoEntry } from "../registry";
import { StretchRefreshDemo } from "./StretchRefreshDemo";

export const demo: DemoEntry = {
  id: "stretch-refresh",
  title: "Stretch refresh",
  kind: "component",
  tier: "pro",
  Component: StretchRefreshDemo,
};
