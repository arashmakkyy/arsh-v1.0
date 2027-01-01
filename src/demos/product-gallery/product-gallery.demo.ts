import type { DemoEntry } from "../registry";
import { ProductGalleryDemo } from "./ProductGalleryDemo";

export const demo: DemoEntry = {
  id: "product-gallery",
  title: "Product gallery",
  kind: "component",
  tier: "pro",
  Component: ProductGalleryDemo,
};
