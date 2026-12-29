import type { DemoEntry } from "../registry";
import { GestureOnboardingDemo } from "./GestureOnboardingDemo";

export const demo: DemoEntry = {
  id: "gesture-onboarding",
  title: "Gesture onboarding",
  kind: "component",
  tier: "pro",
  Component: GestureOnboardingDemo,
};
