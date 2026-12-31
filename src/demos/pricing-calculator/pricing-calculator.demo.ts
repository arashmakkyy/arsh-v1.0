import type { DemoEntry } from "../registry";
import { PricingCalculatorDemo } from "./PricingCalculatorDemo";

export const demo: DemoEntry = {
  id: "pricing-calculator",
  title: "Pricing Calculator",
  kind: "block",
  tier: "pro",
  Component: PricingCalculatorDemo,
};
