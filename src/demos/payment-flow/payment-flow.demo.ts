import type { DemoEntry } from "../registry";
import { PaymentFlowDemo } from "./PaymentFlowDemo";

export const demo: DemoEntry = {
  id: "payment-flow",
  title: "Payment Flow",
  kind: "component",
  tier: "pro",
  Component: PaymentFlowDemo,
};
