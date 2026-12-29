import type { DemoEntry } from "../registry";
import { ObservabilityTraceDemo } from "./ObservabilityTraceDemo";

export const demo: DemoEntry = {
  id: "observability-trace",
  title: "Observability Trace",
  kind: "component",
  tier: "pro",
  Component: ObservabilityTraceDemo,
};
