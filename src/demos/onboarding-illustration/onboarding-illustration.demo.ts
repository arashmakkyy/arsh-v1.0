import type { DemoEntry } from "../registry";
import { OnboardingIllustrationDemo } from "./OnboardingIllustrationDemo";

export const demo: DemoEntry = {
  id: "onboarding-illustration",
  title: "Onboarding Illustration",
  kind: "block",
  tier: "pro",
  Component: OnboardingIllustrationDemo,
};
