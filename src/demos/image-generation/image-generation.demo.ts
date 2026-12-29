import type { DemoEntry } from "../registry";
import { ImageGenerationDemo } from "./ImageGenerationDemo";

export const demo: DemoEntry = {
  id: "image-generation",
  title: "Image Generation",
  kind: "component",
  tier: "pro",
  Component: ImageGenerationDemo,
};
