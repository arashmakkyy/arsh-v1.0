import type { DemoEntry } from "../registry";
import { TrialBannerDemo } from "./TrialBannerDemo";

export const demo: DemoEntry = {
  id: "trial-banner",
  title: "Trial Banner",
  kind: "component",
  tier: "pro",
  Component: TrialBannerDemo,
};
