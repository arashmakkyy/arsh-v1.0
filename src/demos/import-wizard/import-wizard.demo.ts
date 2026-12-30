import type { DemoEntry } from "../registry";
import { ImportWizardDemo } from "./ImportWizardDemo";

export const demo: DemoEntry = {
  id: "import-wizard",
  title: "Import Wizard",
  kind: "block",
  tier: "pro",
  Component: ImportWizardDemo,
};
