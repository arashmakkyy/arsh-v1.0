import type { CSSProperties } from "react";

export type ShareRole = "viewer" | "commenter" | "editor";
export type ShareMemberRole = "owner" | ShareRole;
export type ShareGeneralAccess = "restricted" | "link";

export interface ShareAccessContact {
  email: string;
  name?: string;
  src?: string;
}

export interface ShareAccessMember extends ShareAccessContact {
  id: string;
  role: ShareMemberRole;
  pending?: boolean;
}

export interface ShareAccessLabels {
  heading: string;
  placeholder: string;
  peopleWithAccess: string;
  generalAccess: string;
  owner: string;
  you: string;
  invited: string;
  inviteAs: string;
  invite: string;
  sending: string;
  copyLink: string;
  linkCopied: string;
  couldNotCopy: string;
  done: string;
  restricted: string;
  restrictedDescription: string;
  anyoneWithLink: string;
  anyoneDescription: string;
  anyoneMenuDescription: string;
  removeAccess: string;
  undo: string;
  suggestions: string;
  invalidEmail: string;
  inviteFailed: string;
  roles: Record<ShareRole, { label: string; description: string }>;
}

export const DEFAULT_LABELS: ShareAccessLabels = {
  heading: "Share \u201C{title}\u201D",
  placeholder: "Add people by name or email",
  peopleWithAccess: "People with access",
  generalAccess: "General access",
  owner: "Owner",
  you: "(you)",
  invited: "Invited",
  inviteAs: "Invite as",
  invite: "Invite",
  sending: "Sending",
  copyLink: "Copy link",
  linkCopied: "Link copied",
  couldNotCopy: "Couldn\u2019t copy",
  done: "Done",
  restricted: "Restricted",
  restrictedDescription: "Only people with access can open",
  anyoneWithLink: "Anyone with the link",
  anyoneDescription: "Anyone who has the link can {verb}",
  anyoneMenuDescription: "No sign in needed",
  removeAccess: "Remove access",
  undo: "Undo",
  suggestions: "Suggestions",
  invalidEmail: "\u201C{value}\u201D isn\u2019t a valid email address",
  inviteFailed: "Couldn\u2019t send the invite. Try again.",
  roles: {
    viewer: { label: "Can view", description: "Read only" },
    commenter: { label: "Can comment", description: "Suggest and discuss" },
    editor: { label: "Can edit", description: "Make any change" },
  },
};

export interface ShareAccessProps {
  title?: string;
  members?: readonly ShareAccessMember[];
  defaultMembers?: readonly ShareAccessMember[];
  onMembersChange?: (members: ShareAccessMember[]) => void;
  access?: ShareGeneralAccess;
  defaultAccess?: ShareGeneralAccess;
  onAccessChange?: (access: ShareGeneralAccess) => void;
  linkRole?: ShareRole;
  defaultLinkRole?: ShareRole;
  onLinkRoleChange?: (role: ShareRole) => void;
  directory?: readonly ShareAccessContact[];
  link?: string;
  selfId?: string;
  defaultInviteRole?: ShareRole;
  onInvite?: (people: ShareAccessContact[], role: ShareRole) => void | Promise<void>;
  onCopyLink?: (link: string) => void;
  onDone?: () => void;
  labels?: Partial<ShareAccessLabels>;
  className?: string;
  style?: CSSProperties;
}

export const ROLE_ORDER: ShareRole[] = ["viewer", "commenter", "editor"];
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
