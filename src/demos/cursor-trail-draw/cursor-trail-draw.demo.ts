import type { DemoEntry } from "../registry";
import { CursorTrailDrawDemo } from "./CursorTrailDrawDemo";

export const demo: DemoEntry = {
  id: "cursor-trail-draw",
  title: "Cursor trail draw",
  kind: "component",
  tier: "pro",
  Component: CursorTrailDrawDemo,
};
