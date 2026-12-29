import { IntercomLogo, LinearLogo, OktaLogo, PostHogLogo, StripeLogo, ZendeskLogo } from "./brand-icons";
import type { AccountHealthAccount, AccountHealthPeriod } from "./types";

export const sampleAccount: AccountHealthAccount = {
  name: "Linear",
  plan: "Enterprise",
  arr: "$184,000 ARR",
  logo: (
    <span className="text-foreground [&_path]:fill-current">
      <LinearLogo size={24} />
    </span>
  ),
  termStart: new Date(Date.UTC(2025, 11, 13)),
  renewalDate: new Date(Date.UTC(2026, 11, 13)),
};

const sources = {
  usage: { source: <PostHogLogo size={14} />, sourceLabel: "From PostHog" },
  seats: { source: <OktaLogo size={14} />, sourceLabel: "From Okta" },
  tickets: {
    source: (
      <span className="text-foreground [&_path]:fill-current">
        <ZendeskLogo size={14} />
      </span>
    ),
    sourceLabel: "From Zendesk",
  },
  nps: {
    source: (
      <span dir="ltr" className="block h-[14px] w-[14px] overflow-hidden text-[oklch(0.62_0.16_245)] [&_path]:fill-current">
        <IntercomLogo size={14} className="h-[14px] w-[55px] max-w-none shrink-0" />
      </span>
    ),
    sourceLabel: "From Intercom",
  },
  invoice: { source: <StripeLogo size={14} />, sourceLabel: "From Stripe" },
};

export const samplePeriods: AccountHealthPeriod[] = [
  {
    id: "30d",
    label: "30d",
    spanLabel: "30 days",
    score: 62,
    previousScore: 71,
    summary: "Analytics usage fell 18%. Three critical export issues remain open.",
    action: {
      label: "Schedule QBR",
      title: "Schedule a QBR with Linear",
      reason: "Usage dropped 18% in Analytics",
      doneLabel: "Invite drafted for Tue, Nov 3, 10:00",
    },
    signals: [
      { id: "usage", label: "Product usage", detail: "Analytics down 18%", value: "61%", status: "risk", trend: [78, 77, 76, 74, 73, 72, 70, 68, 66, 64, 62, 61], ...sources.usage },
      { id: "seats", label: "Seat utilization", detail: "188 of 212 seats active", value: "89%", status: "good", trend: [80, 81, 83, 82, 84, 85, 84, 86, 87, 86, 88, 89], ...sources.seats },
      { id: "tickets", label: "Support tickets", detail: "3 P1 on CSV exports", value: "14 open", status: "risk", trend: [6, 7, 6, 8, 8, 9, 9, 10, 11, 11, 13, 14], ...sources.tickets },
      { id: "nps", label: "NPS", detail: "Was +41 last quarter", value: "+32", status: "watch", trend: [41, 40, 40, 39, 38, 37, 36, 35, 34, 34, 33, 32], ...sources.nps },
      { id: "invoice", label: "Invoice status", detail: "Paid Oct 1, net 30", value: "Paid", status: "good", trend: [92, 96, 90, 94, 88, 93, 87, 91, 86, 90, 85, 84], ...sources.invoice },
    ],
  },
  {
    id: "90d",
    label: "90d",
    spanLabel: "90 days",
    score: 62,
    previousScore: 76,
    summary: "Usage fell 31% this quarter as export tickets tripled.",
    action: {
      label: "Schedule QBR",
      title: "Schedule a QBR with Linear",
      reason: "Usage down 31% in Analytics since July",
      doneLabel: "Invite drafted for Tue, Nov 3, 10:00",
    },
    signals: [
      { id: "usage", label: "Product usage", detail: "Analytics down 31% since July", value: "61%", status: "risk", trend: [92, 90, 88, 85, 83, 80, 78, 74, 71, 68, 64, 61], ...sources.usage },
      { id: "seats", label: "Seat utilization", detail: "Up from 171 seats in July", value: "89%", status: "good", trend: [74, 76, 77, 79, 80, 81, 83, 84, 85, 87, 88, 89], ...sources.seats },
      { id: "tickets", label: "Support tickets", detail: "Tripled since July", value: "14 open", status: "risk", trend: [5, 5, 6, 6, 7, 8, 8, 9, 10, 11, 12, 14], ...sources.tickets },
      { id: "nps", label: "NPS", detail: "Was +48 in July", value: "+32", status: "watch", trend: [48, 47, 45, 44, 42, 41, 39, 38, 36, 35, 33, 32], ...sources.nps },
      { id: "invoice", label: "Invoice status", detail: "3 of 3 paid on time", value: "Paid", status: "good", trend: [94, 90, 95, 89, 93, 88, 92, 87, 91, 86, 89, 85], ...sources.invoice },
    ],
  },
];
