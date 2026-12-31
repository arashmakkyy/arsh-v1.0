import type { DemoEntry } from "../registry";
import { ModelPickerDemo } from "./ModelPickerDemo";

export const demo: DemoEntry = {
  id: "model-picker",
  title: "Model Picker",
  kind: "block",
  tier: "pro",
  Component: ModelPickerDemo,
};
