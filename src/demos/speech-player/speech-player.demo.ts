import type { DemoEntry } from "../registry";
import { SpeechPlayerDemo } from "./SpeechPlayerDemo";

export const demo: DemoEntry = {
  id: "speech-player",
  title: "Speech Player",
  kind: "component",
  tier: "pro",
  Component: SpeechPlayerDemo,
};
