import type { DemoEntry } from "../registry";
import { VoiceOrbDemo } from "./VoiceOrbDemo";

export const demo: DemoEntry = {
  id: "voice-orb",
  title: "Voice orb",
  kind: "component",
  tier: "pro",
  Component: VoiceOrbDemo,
};
