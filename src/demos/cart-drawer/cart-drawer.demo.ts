import type { DemoEntry } from "../registry";
import { CartDrawerDemo } from "./CartDrawerDemo";

export const demo: DemoEntry = {
  id: "cart-drawer",
  title: "Cart Drawer",
  kind: "block",
  tier: "pro",
  Component: CartDrawerDemo,
};
