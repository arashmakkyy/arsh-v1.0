import type { ComponentType } from "react";
import type { KanbanBoardLabels } from "./labels";

export type KanbanTone = "neutral" | "violet" | "sky" | "orchid" | "rose" | "amber" | "green" | "teal";
export type KanbanPriority = "urgent" | "high" | "medium" | "low" | "none";
export type KanbanColumnKind = "backlog" | "unstarted" | "started" | "review" | "done";
export type KanbanGroupBy = "status" | "assignee";

export interface KanbanIconProps { size?: number; className?: string }
export type KanbanIcon = ComponentType<KanbanIconProps>;

export interface KanbanColumn {
  id: string;
  name: string;
  kind?: KanbanColumnKind;
  /** WIP limit; the header shows count/limit and flags over-limit columns. */
  limit?: number;
}

export interface KanbanPerson {
  id: string;
  name: string;
  email?: string;
}

export interface KanbanProject {
  id: string;
  name: string;
  /** Prefix for new card ids, e.g. "CHK". */
  key: string;
  tone?: KanbanTone;
  /** Built-in glyph name ("cart", "smartphone", "waypoints", "shapes") or a custom icon component. */
  icon?: string | KanbanIcon;
  pinned?: boolean;
}

export interface KanbanLabel {
  id: string;
  name: string;
  tone?: KanbanTone;
  /** Built-in glyph name or a custom icon component; defaults to a tag glyph. */
  icon?: string | KanbanIcon;
}

export interface KanbanSubIssue { id: string; title: string; done: boolean }

export interface KanbanLink {
  kind: "github" | "figma";
  /** Pull request number for github links. */
  id?: string;
  title: string;
  subtitle?: string;
  state?: "open" | "draft" | "merged";
}

export interface KanbanCard {
  id: string;
  title: string;
  description?: string;
  column: string;
  priority: KanbanPriority;
  assignee: string;
  labels: string[];
  estimate?: number;
  /** Due date in the "Nov 13" form. */
  due?: string;
  project?: string;
  inCycle?: boolean;
  comments?: number;
  subIssues?: KanbanSubIssue[];
  links?: KanbanLink[];
}

export interface KanbanActivity {
  id: string;
  kind: "event" | "comment";
  /** Person id of the actor/author. */
  actor: string;
  /** Event action ("created the issue") or comment body. */
  text: string;
  when: string;
}

export interface KanbanCycle { name: string; start: string; end: string }

export interface KanbanBoardProps {
  columns?: KanbanColumn[];
  people?: KanbanPerson[];
  cards?: KanbanCard[];
  defaultCards?: KanbanCard[];
  onCardsChange?: (cards: KanbanCard[]) => void;
  defaultGroupBy?: KanbanGroupBy;
  currentUser?: string;
  projects?: KanbanProject[];
  labels?: KanbanLabel[];
  defaultProject?: string;
  workspace?: string;
  today?: string;
  cycle?: KanbanCycle;
  activity?: Record<string, KanbanActivity[]>;
  uiLabels?: Partial<KanbanBoardLabels>;
  className?: string;
}
