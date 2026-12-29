import type { DemoEntry } from "../registry";
import { CheckoutLiveDemo } from "./CheckoutLiveDemo";

export const demo: DemoEntry = {
  id: "checkout-live",
  title: "Live Checkout",
  kind: "block",
  tier: "pro",
  Component: CheckoutLiveDemo,
};
