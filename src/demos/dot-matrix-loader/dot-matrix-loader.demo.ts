import type { DemoEntry } from "../registry";
import { DotMatrixLoaderDemo } from "./DotMatrixLoaderDemo";

export const demo: DemoEntry = {
  id: "dot-matrix-loader",
  title: "Dot matrix loader",
  kind: "component",
  tier: "pro",
  Component: DotMatrixLoaderDemo,
};
