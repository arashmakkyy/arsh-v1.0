import type { DemoEntry } from "../registry";
import { PiiRedactionDemo } from "./PiiRedactionDemo";

export const demo: DemoEntry = {
  id: "pii-redaction",
  title: "PII Redaction",
  kind: "component",
  tier: "pro",
  Component: PiiRedactionDemo,
};
