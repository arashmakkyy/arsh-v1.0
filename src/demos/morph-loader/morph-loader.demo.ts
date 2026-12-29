import type { DemoEntry } from "../registry";
import { MorphLoaderDemo } from "./MorphLoaderDemo";

export const demo: DemoEntry = {
  id: "morph-loader",
  title: "Morph loader",
  kind: "component",
  tier: "pro",
  Component: MorphLoaderDemo,
};
