import type { DemoEntry } from "../registry";
import { EnvVariablesDemo } from "./EnvVariablesDemo";

export const demo: DemoEntry = {
  id: "env-variables",
  title: "Environment Variables",
  kind: "block",
  tier: "pro",
  Component: EnvVariablesDemo,
};
