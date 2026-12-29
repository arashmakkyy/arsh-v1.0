import type { DemoEntry } from "../registry";
import { AvailabilityPickerDemo } from "./AvailabilityPickerDemo";

export const demo: DemoEntry = {
  id: "availability-picker",
  title: "Availability Picker",
  kind: "block",
  tier: "pro",
  Component: AvailabilityPickerDemo,
};
