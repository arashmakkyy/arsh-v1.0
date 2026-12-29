import type { DemoEntry } from "../registry";
import { TeamSwitcherDemo } from "./TeamSwitcherDemo";

export const demo: DemoEntry = {
  id: "team-switcher",
  title: "Team Switcher",
  kind: "component",
  tier: "pro",
  Component: TeamSwitcherDemo,
};
