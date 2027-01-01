import type { DemoEntry } from "../registry";
import { LightboxGalleryDemo } from "./LightboxGalleryDemo";

export const demo: DemoEntry = {
  id: "lightbox-gallery",
  title: "Lightbox gallery",
  kind: "component",
  tier: "pro",
  Component: LightboxGalleryDemo,
};
