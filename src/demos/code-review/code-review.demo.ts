import type { DemoEntry } from "../registry";
import { CodeReviewDemo } from "./CodeReviewDemo";

export const demo: DemoEntry = {
  id: "code-review",
  title: "Code Review",
  kind: "block",
  tier: "pro",
  Component: CodeReviewDemo,
};
