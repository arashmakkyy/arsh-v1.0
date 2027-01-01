import type { DemoEntry } from "../registry";
import { ProjectBoardDemo } from "./ProjectBoardDemo";

export const demo: DemoEntry = {
  id: "project-board",
  title: "Project Board",
  kind: "screen",
  tier: "pro",
  Component: ProjectBoardDemo,
};
