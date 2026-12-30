import type { DemoEntry } from "../registry";
import { ConnectedScatterDemo } from "./ConnectedScatterDemo";

export const demo: DemoEntry = {
  id: "connected-scatter",
  title: "Connected Scatter",
  kind: "block",
  tier: "pro",
  Component: ConnectedScatterDemo,
};
