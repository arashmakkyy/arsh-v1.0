import type { DemoEntry } from "../registry";
import { MixtureOfExpertsDemo } from "./MixtureOfExpertsDemo";

export const demo: DemoEntry = {
  id: "mixture-of-experts",
  title: "Mixture of Experts",
  kind: "component",
  tier: "pro",
  Component: MixtureOfExpertsDemo,
};
