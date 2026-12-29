import type { DemoEntry } from "../registry";
import { VoiceRecorderDemo } from "./VoiceRecorderDemo";

export const demo: DemoEntry = {
  id: "voice-recorder",
  title: "Voice Recorder",
  kind: "component",
  tier: "pro",
  Component: VoiceRecorderDemo,
};
