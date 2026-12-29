import type { DemoEntry } from "../registry";
import { CreditTopupDemo } from "./CreditTopupDemo";

export const demo: DemoEntry = {
  id: "credit-topup",
  title: "Credit Top-up",
  kind: "block",
  tier: "pro",
  Component: CreditTopupDemo,
};
