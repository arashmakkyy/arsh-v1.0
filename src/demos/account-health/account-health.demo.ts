import type { DemoEntry } from "../registry";
import { AccountHealthDemo } from "./AccountHealthDemo";

export const demo: DemoEntry = {
  id: "account-health",
  title: "Account Health",
  kind: "block",
  tier: "pro",
  Component: AccountHealthDemo,
};
