import type { DemoEntry } from "../registry";
import { TeamDirectoryDemo } from "./TeamDirectoryDemo";

export const demo: DemoEntry = {
  id: "team-directory",
  title: "Team Directory",
  kind: "screen",
  tier: "pro",
  Component: TeamDirectoryDemo,
};
