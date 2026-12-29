import type { DemoEntry } from "../registry";
import { DnsResolutionDemo } from "./DnsResolutionDemo";

export const demo: DemoEntry = {
  id: "dns-resolution",
  title: "DNS Resolution",
  kind: "component",
  tier: "pro",
  Component: DnsResolutionDemo,
};
