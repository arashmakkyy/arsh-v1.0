import type { DemoEntry } from "../registry";
import { SandTextDemo } from "./SandTextDemo";

export const demo: DemoEntry = {
  id: "sand-text",
  title: "Sand text",
  kind: "component",
  tier: "pro",
  Component: SandTextDemo,
};
