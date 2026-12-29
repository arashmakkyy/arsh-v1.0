import type { DemoEntry } from "../registry";
import { ToneTunerDemo } from "./ToneTunerDemo";

export const demo: DemoEntry = {
  id: "tone-tuner",
  title: "Tone Tuner",
  kind: "component",
  tier: "pro",
  Component: ToneTunerDemo,
};
