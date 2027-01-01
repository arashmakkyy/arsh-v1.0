import type { DemoEntry } from "../registry";
import { TwoFactorSetupDemo } from "./TwoFactorSetupDemo";

export const demo: DemoEntry = {
  id: "two-factor-setup",
  title: "Two-Factor Setup",
  kind: "block",
  tier: "pro",
  Component: TwoFactorSetupDemo,
};
