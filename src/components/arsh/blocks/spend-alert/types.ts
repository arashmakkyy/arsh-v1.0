import type { ReactNode } from "react";

export type SpendChannel = "email" | "slack" | "pagerduty";

export interface SpendAlertSettings {
  budget: number;
  threshold: number;
  channels: Record<SpendChannel, boolean>;
  hardStop: boolean;
}

export interface SpendPeriod {
  label: string;
  short: string;
  day: number;
  days: number;
  resetsOn: string;
}

export interface SpendAlertLabels {
  monthlyBudget: string;
  alertAt: string;
  notify: string;
  email: string;
  slack: string;
  pagerduty: string;
  pagerdutySuffix: string;
  hardStop: string;
  hardStopOff: string;
  hardStopOn: string;
  slackPreview: string;
  previewOff: string;
  appBadge: string;
  used: string;
  forecast: string;
  spent: string;
  usedSuffix: string;
  sendTest: string;
  save: string;
  saving: string;
  sending: string;
  saved: string;
  sent: string;
  unsaved: string;
  simulated: string;
  saveError: string;
  sendError: string;
  onTrack: string;
  overBudget: string;
  thresholdPassed: string;
  forecastCrosses: string;
  resets: string;
  invalidBudget: string;
  budgetBelowSpend: string;
  alsoEmailed: string;
  alsoPaged: string;
  passed: string;
}

export const DEFAULT_LABELS: SpendAlertLabels = {
  monthlyBudget: "Monthly budget",
  alertAt: "Alert at",
  notify: "Notify",
  email: "Email",
  slack: "Slack",
  pagerduty: "PagerDuty",
  pagerdutySuffix: "at 100%",
  hardStop: "Hard stop at 100%",
  hardStopOff: "Keep serving past the budget",
  hardStopOn: "Requests stop when spend reaches the budget",
  slackPreview: "Slack preview",
  previewOff: "Turn on Slack to preview this alert",
  appBadge: "App",
  used: "Used",
  forecast: "Forecast",
  spent: "Spent",
  usedSuffix: "used",
  sendTest: "Send test",
  save: "Save",
  saving: "Saving",
  sending: "Sending",
  saved: "Saved",
  sent: "Test sent",
  unsaved: "Unsaved changes",
  simulated: "Simulated, nothing was sent",
  saveError: "Could not save. Try again.",
  sendError: "Could not send the test. Try again.",
  onTrack: "On track",
  overBudget: "Over budget",
  thresholdPassed: "Threshold passed",
  forecastCrosses: "Forecast crosses {date}",
  resets: "Resets {date}, in {days} days",
  invalidBudget: "Enter a budget above {amount}",
  budgetBelowSpend: "Spend already exceeds this budget",
  alsoEmailed: "Also emailed {destination}",
  alsoPaged: "PagerDuty pages {destination} at 100%",
  passed: "{project} passed {threshold}% of budget",
};

export interface SpendAlertProps {
  title?: string;
  project?: string;
  scope?: string;
  spend?: number;
  forecast?: number;
  period?: SpendPeriod;
  currency?: string;
  defaultValue?: Partial<SpendAlertSettings>;
  markers?: number[];
  destinations?: Partial<Record<SpendChannel, string>>;
  appName?: string;
  lastSaved?: string;
  labels?: Partial<SpendAlertLabels>;
  /** Override for the real PagerDuty mark (brand-icons) shown by default. */
  pagerdutyMark?: ReactNode;
  onChange?: (settings: SpendAlertSettings) => void;
  onSave?: (settings: SpendAlertSettings, signal: AbortSignal) => Promise<void>;
  onSendTest?: (settings: SpendAlertSettings, signal: AbortSignal) => Promise<void>;
  className?: string;
}

export const DEFAULT_SETTINGS: SpendAlertSettings = {
  budget: 5000,
  threshold: 80,
  channels: { email: true, slack: true, pagerduty: false },
  hardStop: false,
};

export const DEFAULT_PERIOD: SpendPeriod = {
  label: "October",
  short: "Oct",
  day: 27,
  days: 31,
  resetsOn: "Nov 1",
};

export const DEFAULT_DESTINATIONS: Record<SpendChannel, string> = {
  email: "finance@acme.com",
  slack: "#eng-spend",
  pagerduty: "Platform on-call",
};
