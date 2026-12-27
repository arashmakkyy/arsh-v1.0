import type { DemoEntry } from "../registry";
import { AskYourDataDemo } from "./AskYourDataDemo";

export const demo: DemoEntry = {
  id: "ask-your-data",
  title: "Ask Your Data",
  kind: "component",
  tier: "pro",
  Component: AskYourDataDemo,
};
