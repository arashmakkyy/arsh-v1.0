import type { DemoEntry } from "../registry";
import { LeadScoringDemo } from "./LeadScoringDemo";

export const demo: DemoEntry = {
  id: "lead-scoring",
  title: "Lead Scoring",
  kind: "block",
  tier: "pro",
  Component: LeadScoringDemo,
};
