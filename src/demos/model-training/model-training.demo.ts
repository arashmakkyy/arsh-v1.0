import type { DemoEntry } from "../registry";
import { ModelTrainingDemo } from "./ModelTrainingDemo";

export const demo: DemoEntry = {
  id: "model-training",
  title: "Model Training",
  kind: "component",
  tier: "pro",
  Component: ModelTrainingDemo,
};
