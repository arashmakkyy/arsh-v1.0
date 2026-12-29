import type { DemoEntry } from "../registry";
import { ProviderKeysDemo } from "./ProviderKeysDemo";

export const demo: DemoEntry = {
  id: "provider-keys",
  title: "Provider Keys",
  kind: "component",
  tier: "pro",
  Component: ProviderKeysDemo,
};
