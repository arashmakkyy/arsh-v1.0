import type { DemoEntry } from "../registry";
import { CubeMascotDemo } from "./CubeMascotDemo";

export const demo: DemoEntry = {
  id: "cube-mascot",
  title: "Cube Mascot",
  kind: "component",
  tier: "pro",
  Component: CubeMascotDemo,
};
