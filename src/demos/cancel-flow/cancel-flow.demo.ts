import type { DemoEntry } from "../registry";
import { CancelFlowDemo } from "./CancelFlowDemo";

export const demo: DemoEntry = {
  id: "cancel-flow",
  title: "Cancel Flow",
  kind: "block",
  tier: "pro",
  Component: CancelFlowDemo,
};
