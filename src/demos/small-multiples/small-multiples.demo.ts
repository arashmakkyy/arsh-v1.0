import type { DemoEntry } from "../registry";
import { SmallMultiplesDemo } from "./SmallMultiplesDemo";

export const demo: DemoEntry = {
  id: "small-multiples",
  title: "Small Multiples",
  kind: "block",
  tier: "pro",
  Component: SmallMultiplesDemo,
};
