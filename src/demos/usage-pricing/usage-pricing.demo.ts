import type { DemoEntry } from "../registry";
import { UsagePricingDemo } from "./UsagePricingDemo";

export const demo: DemoEntry = {
  id: "usage-pricing",
  title: "Usage Pricing",
  kind: "block",
  tier: "pro",
  Component: UsagePricingDemo,
};
