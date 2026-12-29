import type { TrialStatus } from "./types";

const DAY = 86_400_000;

export function resolveEndsAt(endsAt: Date | number | string | undefined, daysLeft: number): Date {
  if (endsAt !== undefined) return new Date(endsAt);
  // Sample anchor from the spec: October 27, 2026 plus daysLeft (UTC noon
  // keeps the formatted calendar day stable in every timezone).
  return new Date(Date.UTC(2026, 9, 27, 12) + daysLeft * DAY);
}

const fmt = (d: Date, opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-US", { timeZone: "UTC", ...opts }).format(d);

export const shortDate = (d: Date) => fmt(d, { month: "short", day: "numeric" });
export const weekdayDate = (d: Date) =>
  `${fmt(d, { weekday: "short" })}, ${shortDate(d)}`;
export const weekday = (d: Date) => fmt(d, { weekday: "long" });

export interface TrialCopy {
  title: string;
  bannerSub: string;
  cardSub: string;
  listHead: string;
  pillLabel: string;
}

export function trialCopy(args: {
  status: TrialStatus;
  plan: string;
  daysLeft: number;
  ends: Date;
  workspace: string;
  lossSummary: string;
}): TrialCopy {
  const { status, plan, daysLeft, ends, workspace, lossSummary } = args;
  const days = `${daysLeft} ${daysLeft === 1 ? "day" : "days"}`;
  switch (status) {
    case "warning":
      return {
        title: `Your ${plan} trial ends in ${days}`,
        bannerSub: `On ${weekday(ends)} you lose ${lossSummary}.`,
        cardSub: `Ends ${weekdayDate(ends)}`,
        listHead: `You lose these on ${weekday(ends)}`,
        pillLabel: `${days} left`,
      };
    case "expired":
      return {
        title: `Your ${plan} trial has ended`,
        bannerSub: `${lossSummary} are paused on Free.`,
        cardSub: `Ended ${weekdayDate(ends)}`,
        listHead: `Paused while ${workspace} is on Free`,
        pillLabel: "Trial ended",
      };
    case "upgraded":
      return {
        title: `You're all set on ${plan}`,
        bannerSub: `Payment method added. Billing starts ${shortDate(ends)}.`,
        cardSub: `Billing starts ${weekdayDate(ends)}`,
        listHead: `Included in ${plan}`,
        pillLabel: plan,
      };
    default:
      return {
        title: `${plan} trial · ${days} left`,
        bannerSub: `Keep ${lossSummary} after ${shortDate(ends)}.`,
        cardSub: `Trial ends ${weekdayDate(ends)}`,
        listHead: "Add a card to keep",
        pillLabel: `${days} left`,
      };
  }
}

export function snoozeUntil(option: string, ends: Date, daysLeft: number, warnAt: number): Date {
  const today = ends.getTime() - daysLeft * DAY;
  const offset =
    option === "tomorrow" ? 1 : option === "three-days" ? 3 : Math.max(1, daysLeft - warnAt);
  return new Date(today + offset * DAY);
}
