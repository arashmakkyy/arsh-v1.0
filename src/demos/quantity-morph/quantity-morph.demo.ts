import type { DemoEntry } from "../registry";
import { QuantityMorphDemo } from "./QuantityMorphDemo";

export const demo: DemoEntry = {
  id: "quantity-morph",
  title: "Quantity morph",
  kind: "component",
  tier: "pro",
  Component: QuantityMorphDemo,
};
