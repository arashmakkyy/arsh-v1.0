import type { DemoEntry } from "../registry";
import { HeroAuroraDemo } from "./HeroAuroraDemo";

export const demo: DemoEntry = {
  id: "hero-aurora",
  title: "Aurora hero",
  kind: "block",
  tier: "pro",
  Component: HeroAuroraDemo,
};
