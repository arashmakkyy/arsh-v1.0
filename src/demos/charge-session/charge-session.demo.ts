import type { DemoEntry } from "../registry";
import { ChargeSessionDemo } from "./ChargeSessionDemo";

export const demo: DemoEntry = {
  id: "charge-session",
  title: "Charge session",
  kind: "component",
  tier: "pro",
  Component: ChargeSessionDemo,
};
