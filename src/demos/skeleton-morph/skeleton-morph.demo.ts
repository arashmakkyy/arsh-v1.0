import type { DemoEntry } from "../registry";
import { SkeletonMorphDemo } from "./SkeletonMorphDemo";

export const demo: DemoEntry = {
  id: "skeleton-morph",
  title: "Skeleton morph",
  kind: "component",
  tier: "pro",
  Component: SkeletonMorphDemo,
};
