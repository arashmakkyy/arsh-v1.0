export type ActivityType = "comment" | "change" | "deploy" | "file" | "people";

export type ActivityDetail =
  | { kind: "comment"; text: string }
  | { kind: "diff"; file: string; lines: Array<{ sign: " " | "+" | "-"; text: string }> }
  | { kind: "deploy"; status: string; failed?: boolean; commit: string; buildTime: string }
  | { kind: "photos"; scenes: number[] };

export interface Activity {
  id: string;
  type: ActivityType;
  actor: string;
  /** Hue (0-360) for the generated avatar orb. */
  hue: number;
  action: string;
  target: string;
  project: string;
  /** Days before `today`. */
  dayOffset: number;
  time: string;
  unread?: boolean;
  /** One-line preview shown in the meta line. */
  preview?: string;
  detail?: ActivityDetail;
}

export interface ActivityFeedLabels {
  unread: string;
  markAllRead: string;
  all: string;
  comments: string;
  changes: string;
  deploys: string;
  files: string;
  today: string;
  yesterday: string;
  newUpdate: string;
  newUpdates: string;
  unreadSuffix: string;
  status: string;
  commit: string;
  buildTime: string;
  filterLabel: string;
}

export const DEFAULT_LABELS: ActivityFeedLabels = {
  unread: "unread",
  markAllRead: "Mark all read",
  all: "All",
  comments: "Comments",
  changes: "Changes",
  deploys: "Deploys",
  files: "Files",
  today: "Today",
  yesterday: "Yesterday",
  newUpdate: "new update",
  newUpdates: "new updates",
  unreadSuffix: ", unread",
  status: "Status",
  commit: "Commit",
  buildTime: "Build time",
  filterLabel: "Filter activity by type",
};

export interface ActivityFeedProps {
  items?: Activity[];
  incoming?: Activity[];
  incomingInterval?: number;
  today?: string;
  defaultRange?: "today" | "week" | "month";
  onRead?: (ids: string[]) => void;
  title?: string;
  labels?: Partial<ActivityFeedLabels>;
  className?: string;
}
