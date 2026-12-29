import type { DemoEntry } from "../registry";
import { GradientMeshDemo } from "./GradientMeshDemo";

export const demo: DemoEntry = {
  id: "gradient-mesh",
  title: "Gradient mesh",
  kind: "component",
  tier: "pro",
  Component: GradientMeshDemo,
};
