import type { DemoEntry } from "../registry";
import { LineReplayDemo } from "./LineReplayDemo";

export const demo: DemoEntry = {
  id: "line-replay",
  title: "Line Replay",
  kind: "block",
  tier: "pro",
  Component: LineReplayDemo,
};
