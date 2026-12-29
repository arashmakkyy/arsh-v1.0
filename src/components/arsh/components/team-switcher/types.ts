import type { CSSProperties, ReactNode } from "react";

export interface Workspace {
  id: string;
  name: string;
  plan?: string;
  members?: number;
  role?: string;
  /** Brand mark node. Size it in em; the tile sets font-size to its size. */
  logo?: ReactNode;
  /** Tile paint behind the mark. Defaults to a foreground tile. */
  tile?: { background: string; color?: string };
}

export interface TeamSwitcherLabels {
  searchPlaceholder: string;
  dialogLabel: string;
  listLabel: string;
  workspacesLabel: string;
  actionsLabel: string;
  createWorkspace: string;
  joinWithInvite: string;
  back: string;
  workspaceName: string;
  workspaceNamePlaceholder: string;
  cancel: string;
  joinWorkspace: string;
  inviteLabel: string;
  invitePlaceholder: string;
  useSampleInvite: string;
  noInviteYet: string;
  pasteInvite: string;
  untitledWorkspace: string;
  freePlanOwner: string;
  youAreOwner: string;
  /** Templates: {role}, {count}, {query}, {name}. */
  invitedAs: string;
  noMatch: string;
  pressEnterCreate: string;
  switchingWorkspace: string;
  switchingTo: string;
  switchedTo: string;
  simulatedLoaded: string;
  created: string;
  joined: string;
  creating: string;
  joining: string;
  member: string;
  members: string;
  workspaceAria: string;
  nameRequired: string;
  inviteInvalid: string;
  switchFailed: string;
}

export const DEFAULT_LABELS: TeamSwitcherLabels = {
  searchPlaceholder: "Find a workspace",
  dialogLabel: "Switch workspace",
  listLabel: "Workspaces and actions",
  workspacesLabel: "Workspaces",
  actionsLabel: "Actions",
  createWorkspace: "Create workspace",
  joinWithInvite: "Join with invite",
  back: "Back to workspaces",
  workspaceName: "Workspace name",
  workspaceNamePlaceholder: "Northwind Labs",
  cancel: "Cancel",
  joinWorkspace: "Join workspace",
  inviteLabel: "Invite link or code",
  invitePlaceholder: "https://resend.com/invite/…",
  useSampleInvite: "Use a sample invite",
  noInviteYet: "No invite yet",
  pasteInvite: "Paste a link to preview the workspace",
  untitledWorkspace: "Untitled workspace",
  freePlanOwner: "Free plan · You are the owner",
  youAreOwner: "You are the owner",
  invitedAs: "Invited as {role} · {count} members",
  noMatch: "No workspaces match “{query}”",
  pressEnterCreate: "Press Enter to create it",
  switchingWorkspace: "Switching workspace",
  switchingTo: "Switching to {name}",
  switchedTo: "Switched to {name}.",
  simulatedLoaded: "Simulated, nothing was loaded.",
  created: "Created {name} (simulated, nothing was sent).",
  joined: "Joined {name} (simulated, nothing was sent).",
  creating: "Creating",
  joining: "Joining",
  member: "member",
  members: "members",
  workspaceAria: "Workspace: {name}. {detail}",
  nameRequired: "Give your workspace a name",
  inviteInvalid: "That doesn't look like an invite link",
  switchFailed: "Couldn't switch workspace",
};

export interface TeamSwitcherProps {
  workspaces?: readonly Workspace[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string, workspace: Workspace) => void;
  onSwitch?: (workspace: Workspace, signal: AbortSignal) => Promise<void>;
  onCreateWorkspace?: (
    name: string,
    signal: AbortSignal,
  ) => Promise<Workspace | void>;
  onJoinWorkspace?: (
    invite: string,
    signal: AbortSignal,
  ) => Promise<Workspace | void>;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  globalShortcuts?: boolean;
  simulatedDelay?: number;
  disabled?: boolean;
  labels?: Partial<TeamSwitcherLabels>;
  className?: string;
  style?: CSSProperties;
}

export function fill(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? "");
}

export function planLine(
  workspace: Workspace,
  labels: TeamSwitcherLabels,
): string {
  const parts: string[] = [];
  if (workspace.plan) parts.push(workspace.plan);
  if (workspace.members != null) {
    const noun = workspace.members === 1 ? labels.member : labels.members;
    parts.push(`${workspace.members.toLocaleString("en-US")} ${noun}`);
  }
  return parts.join(" · ");
}

export function slugify(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
