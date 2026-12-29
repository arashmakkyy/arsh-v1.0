import type { DemoEntry } from "../registry";
import { GravityWellDemo } from "./GravityWellDemo";

export const demo: DemoEntry = {
  id: "gravity-well",
  title: "Gravity well",
  kind: "component",
  tier: "pro",
  Component: GravityWellDemo,
};
