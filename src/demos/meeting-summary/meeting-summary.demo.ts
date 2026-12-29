import type { DemoEntry } from "../registry";
import { MeetingSummaryDemo } from "./MeetingSummaryDemo";

export const demo: DemoEntry = {
  id: "meeting-summary",
  title: "Meeting Summary",
  kind: "component",
  tier: "pro",
  Component: MeetingSummaryDemo,
};
