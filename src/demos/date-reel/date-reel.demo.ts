import type { DemoEntry } from "../registry";
import { DateReelDemo } from "./DateReelDemo";

export const demo: DemoEntry = {
  id: "date-reel",
  title: "Date reel",
  kind: "component",
  tier: "pro",
  Component: DateReelDemo,
};
