import type { DemoEntry } from "../registry";
import { InvoiceStudioDemo } from "./InvoiceStudioDemo";

export const demo: DemoEntry = {
  id: "invoice-studio",
  title: "Invoice Studio",
  kind: "screen",
  tier: "pro",
  Component: InvoiceStudioDemo,
};
