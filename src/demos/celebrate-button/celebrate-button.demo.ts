import type { DemoEntry } from "../registry";
import { CelebrateButtonDemo } from "./CelebrateButtonDemo";

export const demo: DemoEntry = {
  id: "celebrate-button",
  title: "Celebrate button",
  kind: "component",
  tier: "pro",
  Component: CelebrateButtonDemo,
};
