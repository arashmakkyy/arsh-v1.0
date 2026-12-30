import type { DemoEntry } from "../registry";
import { EvalSuiteDemo } from "./EvalSuiteDemo";

export const demo: DemoEntry = {
  id: "eval-suite",
  title: "Eval Suite",
  kind: "block",
  tier: "pro",
  Component: EvalSuiteDemo,
};
