import type { DemoEntry } from "../registry";
import { AiSetupWizardDemo } from "./AiSetupWizardDemo";

export const demo: DemoEntry = {
  id: "ai-setup-wizard",
  title: "AI Setup Wizard",
  kind: "block",
  tier: "pro",
  Component: AiSetupWizardDemo,
};
