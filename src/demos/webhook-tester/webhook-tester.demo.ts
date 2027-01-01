import type { DemoEntry } from "../registry";
import { WebhookTesterDemo } from "./WebhookTesterDemo";

export const demo: DemoEntry = {
  id: "webhook-tester",
  title: "Webhook Tester",
  kind: "block",
  tier: "pro",
  Component: WebhookTesterDemo,
};
