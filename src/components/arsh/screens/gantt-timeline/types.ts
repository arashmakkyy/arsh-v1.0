import type { ComponentType } from "react";

export type GanttZoom = "day" | "week" | "month";
export type GanttGrouping = "phase" | "team" | "owner";
export type GanttTone = "teal" | "sky" | "orchid" | "violet" | "rose" | "amber" | "green";
export type PersonId = string;

export interface GanttGroup { id: string; name: string }
export interface GanttTeam {
  id: string; name: string; tone: GanttTone;
  icon?: ComponentType<{ size?: number; strokeWidth?: number; className?: string }>;
}
export interface GanttLink {
  kind: "github" | "figma" | "stripe" | "apple" | "google";
  label: string; detail?: string; url: string;
}
export interface GanttTask {
  id: string; name: string; group: string; start: string; end: string;
  progress?: number; assignee?: PersonId; dependsOn?: string[];
  milestone?: boolean; team?: string; links?: GanttLink[];
}
export interface GanttUpdate {
  id: string; person?: PersonId; text: string; task?: string; at: string;
}
export interface GanttChange {
  id: string; start: string; end: string;
  kind: "move" | "resize" | "undo" | "reset" | "edit" | "add" | "delete";
}
export type GanttStatus = "done" | "reached" | "on-track" | "behind" | "conflict" | "not-started";
export interface GanttLabels {
  timeline: string; list: string; updates: string; milestones: string;
  savedViews: string; myTasks: string; atRisk: string; nextTwoWeeks: string;
  filterPlaceholder: string; owner: string; byPhase: string; byTeam: string; byOwner: string;
  day: string; week: string; month: string; today: string; share: string; copied: string;
  newTask: string; dragHint: string; undo: string; reset: string; overview: string;
  tasksWord: string; doneWord: string; updatesWord: string; todayIs: string;
}
