import type { DemoEntry } from "../registry";
import { ShatterButtonDemo } from "./ShatterButtonDemo";

export const demo: DemoEntry = {
  id: "shatter-button",
  title: "Shatter button",
  kind: "component",
  tier: "pro",
  Component: ShatterButtonDemo,
};
