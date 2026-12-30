import type { DemoEntry } from "../registry";
import { HeroSignupDemo } from "./HeroSignupDemo";

export const demo: DemoEntry = {
  id: "hero-signup",
  title: "Hero Signup",
  kind: "block",
  tier: "pro",
  Component: HeroSignupDemo,
};
