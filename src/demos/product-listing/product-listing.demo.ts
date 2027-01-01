import type { DemoEntry } from "../registry";
import { ProductListingDemo } from "./ProductListingDemo";

export const demo: DemoEntry = {
  id: "product-listing",
  title: "Product Listing",
  kind: "screen",
  tier: "pro",
  Component: ProductListingDemo,
};
