import type { DemoEntry } from "../registry";
import { ChordDiagramDemo } from "./ChordDiagramDemo";

export const demo: DemoEntry = {
  id: "chord-diagram",
  title: "Chord diagram",
  kind: "component",
  tier: "pro",
  Component: ChordDiagramDemo,
};
