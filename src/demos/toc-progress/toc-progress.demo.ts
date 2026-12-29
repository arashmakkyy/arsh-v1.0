import type { DemoEntry } from "../registry";
import { TocProgressDemo } from "./TocProgressDemo";

export const demo: DemoEntry = {
  id: "toc-progress",
  title: "Table of Contents Progress",
  kind: "component",
  tier: "pro",
  Component: TocProgressDemo,
};
