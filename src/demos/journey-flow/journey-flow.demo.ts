import type { DemoEntry } from "../registry";
import { JourneyFlowDemo } from "./JourneyFlowDemo";

export const demo: DemoEntry = {
  id: "journey-flow",
  title: "Journey Flow",
  kind: "block",
  tier: "pro",
  Component: JourneyFlowDemo,
};
