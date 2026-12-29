import type { DemoEntry } from "../registry";
import { ResponseFeedbackDemo } from "./ResponseFeedbackDemo";

export const demo: DemoEntry = {
  id: "response-feedback",
  title: "Response Feedback",
  kind: "component",
  tier: "pro",
  Component: ResponseFeedbackDemo,
};
