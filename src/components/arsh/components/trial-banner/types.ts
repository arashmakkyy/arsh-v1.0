import type { ReactNode } from "react";

export type TrialVariant = "banner" | "card" | "pill";
export type TrialStatus = "active" | "warning" | "expired" | "upgraded";
export type TrialSnoozeOption = "tomorrow" | "three-days" | "warning";

export interface TrialFeature {
  id: string;
  label: string;
  detail?: string;
  /** 14px mark. Defaults are supplied for the sample features. */
  icon?: ReactNode;
}

export interface TrialSnooze {
  option: TrialSnoozeOption;
}

export interface TrialBannerLabels {
  comparePlans: string;
  addCard: string;
  adding: string;
  tryAgain: string;
  upgradeTo: string;
  manageBilling: string;
  done: string;
  snooze: string;
  dismiss: string;
  remindTomorrow: string;
  remindThreeDays: string;
  remindWarning: string;
  simulatedCompare: string;
  paymentError: string;
}

export const DEFAULT_LABELS: TrialBannerLabels = {
  comparePlans: "Compare plans",
  addCard: "Add card",
  adding: "Adding…",
  tryAgain: "Try again",
  upgradeTo: "Upgrade to",
  manageBilling: "Manage billing",
  done: "Done",
  snooze: "Snooze",
  dismiss: "Dismiss",
  remindTomorrow: "Remind me tomorrow",
  remindThreeDays: "Remind me in 3 days",
  remindWarning: "Remind me when {days} days are left",
  simulatedCompare: "Simulated: this opens your plans page.",
  paymentError: "Couldn't add a payment method. Try again.",
};

export interface TrialBannerProps {
  variant?: TrialVariant;
  plan?: string;
  daysLeft?: number;
  trialDays?: number;
  endsAt?: Date | number | string;
  warnAt?: number;
  workspace?: string;
  features?: TrialFeature[];
  lossSummary?: string;
  onAddPayment?: (signal: AbortSignal) => Promise<void> | void;
  onComparePlans?: () => void;
  onManageBilling?: () => void;
  onDismiss?: () => void;
  onSnooze?: (snooze: TrialSnooze & { until: Date }) => void;
  collapseTo?: "pill" | "none";
  dismissible?: boolean;
  snoozable?: boolean;
  labels?: Partial<TrialBannerLabels>;
  className?: string;
}
