import type { DemoEntry } from "../registry";
import { CheckoutSummaryDemo } from "./CheckoutSummaryDemo";

export const demo: DemoEntry = {
  id: "checkout-summary",
  title: "Checkout Summary",
  kind: "block",
  tier: "pro",
  Component: CheckoutSummaryDemo,
};
