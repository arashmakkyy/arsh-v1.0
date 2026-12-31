import type { DemoEntry } from "../registry";
import { LogoFieldDemo } from "./LogoFieldDemo";

export const demo: DemoEntry = {
  id: "logo-field",
  title: "Logo Field",
  kind: "block",
  tier: "pro",
  Component: LogoFieldDemo,
};
