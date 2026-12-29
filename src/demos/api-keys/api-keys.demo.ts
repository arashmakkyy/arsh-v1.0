import type { DemoEntry } from "../registry";
import { ApiKeysDemo } from "./ApiKeysDemo";

export const demo: DemoEntry = {
  id: "api-keys",
  title: "API Keys",
  kind: "block",
  tier: "pro",
  Component: ApiKeysDemo,
};
