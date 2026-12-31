import type { DemoEntry } from "../registry";
import { UsageBillingDemo } from "./UsageBillingDemo";

export const demo: DemoEntry = {
  id: "usage-billing",
  title: "Usage Billing",
  kind: "block",
  tier: "pro",
  Component: UsageBillingDemo,
};
