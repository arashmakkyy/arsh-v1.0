import type { DemoEntry } from "../registry";
import { CatchUpDemo } from "./CatchUpDemo";

export const demo: DemoEntry = {
  id: "catch-up",
  title: "Catch Up",
  kind: "block",
  tier: "pro",
  Component: CatchUpDemo,
};
