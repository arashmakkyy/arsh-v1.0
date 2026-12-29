import type { DemoEntry } from "../registry";
import { ConnectorSetupDemo } from "./ConnectorSetupDemo";

export const demo: DemoEntry = {
  id: "connector-setup",
  title: "Connector Setup",
  kind: "component",
  tier: "pro",
  Component: ConnectorSetupDemo,
};
