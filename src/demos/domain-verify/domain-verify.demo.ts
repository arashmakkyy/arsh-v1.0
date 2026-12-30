import type { DemoEntry } from "../registry";
import { DomainVerifyDemo } from "./DomainVerifyDemo";

export const demo: DemoEntry = {
  id: "domain-verify",
  title: "Domain Verify",
  kind: "block",
  tier: "pro",
  Component: DomainVerifyDemo,
};
