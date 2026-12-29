import type { DemoEntry } from "../registry";
import { TldrToggleDemo } from "./TldrToggleDemo";

export const demo: DemoEntry = {
  id: "tldr-toggle",
  title: "TL;DR Toggle",
  kind: "component",
  tier: "pro",
  Component: TldrToggleDemo,
};
