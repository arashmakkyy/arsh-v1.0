import type { DemoEntry } from "../registry";
import { CartFlyDemo } from "./CartFlyDemo";

export const demo: DemoEntry = {
  id: "cart-fly",
  title: "Cart Fly",
  kind: "component",
  tier: "pro",
  Component: CartFlyDemo,
};
