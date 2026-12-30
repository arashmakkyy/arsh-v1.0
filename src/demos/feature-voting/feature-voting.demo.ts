import type { DemoEntry } from "../registry";
import { FeatureVotingDemo } from "./FeatureVotingDemo";

export const demo: DemoEntry = {
  id: "feature-voting",
  title: "Feature Voting",
  kind: "block",
  tier: "pro",
  Component: FeatureVotingDemo,
};
