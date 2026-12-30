import type { DemoEntry } from "../registry";
import { FeatureBentoDemo } from "./FeatureBentoDemo";

export const demo: DemoEntry = {
  id: "feature-bento",
  title: "Feature Bento",
  kind: "block",
  tier: "pro",
  Component: FeatureBentoDemo,
};
