import type { DemoEntry } from "../registry";
import { TrainingRunDemo } from "./TrainingRunDemo";

export const demo: DemoEntry = {
  id: "training-run",
  title: "Training Run",
  kind: "component",
  tier: "pro",
  Component: TrainingRunDemo,
};
