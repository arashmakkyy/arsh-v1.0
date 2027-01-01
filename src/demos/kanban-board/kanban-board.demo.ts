import type { DemoEntry } from "../registry";
import { KanbanBoardDemo } from "./KanbanBoardDemo";

export const demo: DemoEntry = {
  id: "kanban-board",
  title: "Kanban Board",
  kind: "screen",
  tier: "pro",
  Component: KanbanBoardDemo,
};
