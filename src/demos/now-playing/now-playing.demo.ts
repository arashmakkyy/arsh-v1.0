import type { DemoEntry } from "../registry";
import { NowPlayingDemo } from "./NowPlayingDemo";

export const demo: DemoEntry = {
  id: "now-playing",
  title: "Now playing",
  kind: "component",
  tier: "pro",
  Component: NowPlayingDemo,
};
