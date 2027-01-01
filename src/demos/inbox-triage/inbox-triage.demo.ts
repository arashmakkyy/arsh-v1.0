import type { DemoEntry } from "../registry";
import { InboxTriageDemo } from "./InboxTriageDemo";

export const demo: DemoEntry = {
  id: "inbox-triage",
  title: "Inbox Triage",
  kind: "screen",
  tier: "pro",
  Component: InboxTriageDemo,
};
