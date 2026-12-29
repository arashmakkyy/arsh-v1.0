import type { DemoEntry } from "../registry";
import { SpeculativeDecodingDemo } from "./SpeculativeDecodingDemo";

export const demo: DemoEntry = {
  id: "speculative-decoding",
  title: "Speculative Decoding",
  kind: "component",
  tier: "pro",
  Component: SpeculativeDecodingDemo,
};
