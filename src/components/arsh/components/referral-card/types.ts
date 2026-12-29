export type ReferralStage = "invited" | "signed-up" | "earned";
export type ShareChannel = "x" | "linkedin" | "email";

export interface Referral {
  id: string;
  name?: string;
  email: string;
  avatar?: string;
  stage: ReferralStage;
  invitedAt: string;
}

export interface ReferralMilestone {
  goal: number;
  reward: string;
  detail?: string;
}

export interface ReferralCardLabels {
  copy: string;
  copied: string;
  copyFailed: string;
  postOnX: string;
  shareOnLinkedIn: string;
  shareByEmail: string;
  invitePlaceholder: string;
  send: string;
  sending: string;
  hint: string;
  invited: string;
  signedUp: string;
  earned: string;
  justNow: string;
  removeChip: (email: string) => string;
  invalidEmail: (email: string) => string;
  tooMany: (max: number) => string;
  milestoneMore: (count: number, reward: string) => string;
  milestoneUnlocked: (reward: string) => string;
  milestoneProgress: (done: number, goal: number) => string;
  simulatedShare: string;
  simulatedInvite: (count: number) => string;
  inviteSent: (count: number) => string;
  linkCopied: string;
  peopleLabel: string;
}

export const DEFAULT_LABELS: ReferralCardLabels = {
  copy: "Copy",
  copied: "Copied",
  copyFailed: "Failed",
  postOnX: "Post on X",
  shareOnLinkedIn: "Share on LinkedIn",
  shareByEmail: "Share by email",
  invitePlaceholder: "Invite by email",
  send: "Send",
  sending: "Sending",
  hint: "Enter adds an address",
  invited: "Invited",
  signedUp: "Signed up",
  earned: "Earned",
  justNow: "just now",
  removeChip: (email) => `Remove ${email}`,
  invalidEmail: (email) => `${email} is not a full email address`,
  tooMany: (max) => `You can invite up to ${max} people at once`,
  milestoneMore: (count, reward) => `${count} more for ${reward}`,
  milestoneUnlocked: (reward) => `${reward} unlocked`,
  milestoneProgress: (done, goal) => `${done} of ${goal} paid referrals`,
  simulatedShare: "Simulated, nothing was posted.",
  simulatedInvite: (count) => `Simulated ${count} invite${count === 1 ? "" : "s"}.`,
  inviteSent: (count) => `${count} invite${count === 1 ? "" : "s"} sent.`,
  linkCopied: "Invite link copied.",
  peopleLabel: "People you invited",
};

export function referralShareUrl(channel: ShareChannel, link: string, message?: string): string {
  const text = message ?? "Join me and we both get a reward:";
  if (channel === "x")
    return `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(link)}`;
  if (channel === "linkedin")
    return `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(link)}`;
  return `mailto:?subject=${encodeURIComponent("An invite for you")}&body=${encodeURIComponent(`${text}\n${link}`)}`;
}

const day = (monthDay: string) => `${new Date().getFullYear()}-${monthDay}`;
export const SAMPLE_REFERRALS: Referral[] = [
  { id: "ryan", name: "Ryan Sullivan", email: "ryan@ledgerly.com", stage: "invited", invitedAt: day("10-26") },
  { id: "chloe", name: "Chloe Nguyen", email: "chloe@parcel.so", stage: "signed-up", invitedAt: day("10-23") },
  { id: "priya", name: "Priya Shah", email: "priya@hexwork.io", stage: "invited", invitedAt: day("10-21") },
  { id: "daniel", name: "Daniel Kim", email: "daniel@fieldnote.studio", stage: "earned", invitedAt: day("10-17") },
  { id: "jasmine", name: "Jasmine Brooks", email: "jasmine@lumen.dev", stage: "earned", invitedAt: day("10-12") },
  { id: "marcus", name: "Marcus Johnson", email: "marcus@tidewater.co", stage: "earned", invitedAt: day("10-06") },
];
