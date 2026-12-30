import type { DemoEntry } from "../registry";
import { FeedbackBoardDemo } from "./FeedbackBoardDemo";

export const demo: DemoEntry = {
  id: "feedback-board",
  title: "Feedback Board",
  kind: "block",
  tier: "pro",
  Component: FeedbackBoardDemo,
};
