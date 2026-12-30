import type { DemoEntry } from "../registry";
import { IntegrationsDemo } from "./IntegrationsDemo";

export const demo: DemoEntry = {
  id: "integrations",
  title: "Integrations",
  kind: "block",
  tier: "pro",
  Component: IntegrationsDemo,
};
