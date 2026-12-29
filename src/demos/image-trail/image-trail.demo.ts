import type { DemoEntry } from "../registry";
import { ImageTrailDemo } from "./ImageTrailDemo";

export const demo: DemoEntry = {
  id: "image-trail",
  title: "Image trail",
  kind: "component",
  tier: "pro",
  Component: ImageTrailDemo,
};
