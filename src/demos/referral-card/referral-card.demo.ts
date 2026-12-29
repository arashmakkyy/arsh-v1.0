import type { DemoEntry } from "../registry";
import { ReferralCardDemo } from "./ReferralCardDemo";

export const demo: DemoEntry = {
  id: "referral-card",
  title: "Referral Card",
  kind: "component",
  tier: "pro",
  Component: ReferralCardDemo,
};
