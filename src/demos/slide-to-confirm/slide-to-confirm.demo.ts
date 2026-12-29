import type { DemoEntry } from "../registry";
import { SlideToConfirmDemo } from "./SlideToConfirmDemo";

export const demo: DemoEntry = {
  id: "slide-to-confirm",
  title: "Slide to confirm",
  kind: "component",
  tier: "pro",
  Component: SlideToConfirmDemo,
};
