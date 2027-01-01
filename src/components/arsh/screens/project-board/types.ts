import type { ProjectBoardLabels } from "./labels";

export type Stage = "Planned" | "In progress" | "Review" | "Done";
export type Priority = "Low" | "Medium" | "High" | "Urgent";
export type Health = "On track" | "At risk" | "Off track" | "Paused";
export type ProjectIcon = "cart" | "phone" | "api" | "brand";

export interface Person { id: string; name: string; role: string }
export interface TeamMember { person: string; lead?: boolean; load: number }
export interface ProjectLink { kind: "figma" | "github" | "stripe"; title: string; sub: string }
export interface Milestone { id: string; name: string; date: string }
export interface Project {
  id: string; name: string; icon: ProjectIcon; tone: string; health: Health;
  summary: string; launch: string; team: TeamMember[]; links: ProjectLink[];
  milestones: Milestone[];
}
export interface Subtask { id: string; title: string; done: boolean }
export interface TaskComment { id: string; author: string; when: string; body: string }
export interface BoardTask {
  id: string; code: string; project: string; milestone: string; title: string;
  stage: Stage; priority: Priority; due: string; assignee: string;
  comments: number; description?: string; subtasks?: Subtask[];
  commentList?: TaskComment[];
}
export type ActivityKind = "comment" | "update" | "code";
export interface ActivityEvent {
  id: string; project: string; group: string; actor: string; verb: string;
  target: string; mark?: "github" | "figma"; quote?: string; time: string;
  kind: ActivityKind; unread?: boolean;
}
export interface InboxItem {
  id: string; group: string; actor: string; verb: string; target: string;
  mark?: "github"; quote?: string; project: string; time: string; unread: boolean;
}
export interface ProjectBoardProps {
  defaultProject?: string;
  onTaskMove?: (task: { id: string; title: string; stage: Stage }) => void;
  labels?: Partial<ProjectBoardLabels>;
  className?: string;
}
export type BoardView = "project" | "mytasks" | "inbox";
export type ProjectTab = "overview" | "tasks" | "activity";
