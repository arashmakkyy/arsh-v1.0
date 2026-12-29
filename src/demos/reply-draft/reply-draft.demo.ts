import type { DemoEntry } from "../registry";
import { ReplyDraftDemo } from "./ReplyDraftDemo";

export const demo: DemoEntry = {
  id: "reply-draft",
  title: "Reply Draft",
  kind: "component",
  tier: "pro",
  Component: ReplyDraftDemo,
};
