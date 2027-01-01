import type { DemoEntry } from "../registry";
import { ProductDetailDemo } from "./ProductDetailDemo";

export const demo: DemoEntry = {
  id: "product-detail",
  title: "Product Detail",
  kind: "screen",
  tier: "pro",
  Component: ProductDetailDemo,
};
