import type { DemoEntry } from "../registry";
import { BillingOverviewDemo } from "./BillingOverviewDemo";

export const demo: DemoEntry = {
  id: "billing-overview",
  title: "Billing Overview",
  kind: "block",
  tier: "pro",
  Component: BillingOverviewDemo,
};
