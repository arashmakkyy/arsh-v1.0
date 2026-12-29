import type { DemoEntry } from "../registry";
import { PixelMascotDemo } from "./PixelMascotDemo";

export const demo: DemoEntry = {
  id: "pixel-mascot",
  title: "Pixel Mascot",
  kind: "component",
  tier: "pro",
  Component: PixelMascotDemo,
};
