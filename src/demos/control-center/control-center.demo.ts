import type { DemoEntry } from "../registry";
import { ControlCenterDemo } from "./ControlCenterDemo";

export const demo: DemoEntry = {
  id: "control-center",
  title: "Control center",
  kind: "component",
  tier: "pro",
  Component: ControlCenterDemo,
};
