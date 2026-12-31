import type { DemoEntry } from "../registry";
import { OnboardingSurveyDemo } from "./OnboardingSurveyDemo";

export const demo: DemoEntry = {
  id: "onboarding-survey",
  title: "Onboarding Survey",
  kind: "block",
  tier: "pro",
  Component: OnboardingSurveyDemo,
};
