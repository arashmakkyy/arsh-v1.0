import type { DemoEntry } from "../registry";
import { WebhooksDemo } from "./WebhooksDemo";

export const demo: DemoEntry = {
  id: "webhooks",
  title: "Webhooks",
  kind: "block",
  tier: "pro",
  Component: WebhooksDemo,
};
