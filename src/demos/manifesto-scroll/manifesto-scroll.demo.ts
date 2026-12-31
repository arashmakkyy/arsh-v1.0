import type { DemoEntry } from "../registry";
import { ManifestoScrollDemo } from "./ManifestoScrollDemo";

export const demo: DemoEntry = {
  id: "manifesto-scroll",
  title: "Manifesto Scroll",
  kind: "block",
  tier: "pro",
  Component: ManifestoScrollDemo,
};
