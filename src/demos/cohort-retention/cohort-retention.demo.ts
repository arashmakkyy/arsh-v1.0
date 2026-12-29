import type { DemoEntry } from "../registry";
import { CohortRetentionDemo } from "./CohortRetentionDemo";

export const demo: DemoEntry = {
  id: "cohort-retention",
  title: "Cohort Retention",
  kind: "block",
  tier: "pro",
  Component: CohortRetentionDemo,
};
