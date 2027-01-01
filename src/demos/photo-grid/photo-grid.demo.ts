import type { DemoEntry } from "../registry";
import { PhotoGridDemo } from "./PhotoGridDemo";

export const demo: DemoEntry = {
  id: "photo-grid",
  title: "Photo grid",
  kind: "component",
  tier: "pro",
  Component: PhotoGridDemo,
};
