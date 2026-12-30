import {
  HubSpotLogo,
  IntercomLogo,
  LinearLogo,
  StripeLogo,
  VercelLogo,
} from "./brand-icons";
import type { GoalQuarter } from "./types";

const stripe = { name: "Stripe", icon: <StripeLogo size={13} /> };
const linear = { name: "Linear", icon: <LinearLogo size={13} /> };
const vercel = { name: "Vercel", icon: <VercelLogo size={13} /> };
const hubspot = { name: "HubSpot", icon: <HubSpotLogo size={13} /> };
const intercom = {
  name: "Intercom",
  icon: (
    <span className="block h-[13px] w-[13px] overflow-hidden" dir="ltr">
      <IntercomLogo size={13} className="h-[13px] w-[51px] max-w-none shrink-0" />
    </span>
  ),
};

export const sampleGoalQuarters: GoalQuarter[] = [
  {
    id: "q3-2026",
    label: "Q3 2026",
    status: "closed",
    meta: "Closed Sep 30",
    footnote: "Final scores, read only",
    objectives: [
      {
        id: "usage-billing",
        title: "Launch usage based billing",
        owner: { name: "Daniel Kim" },
        keyResults: [
          { id: "metered-billing", title: "Metered billing live on every plan", start: 0, target: 100, current: 100, unit: "%", confidence: "on-track", source: linear },
          { id: "billing-tickets", title: "Billing tickets under 40 a week", start: 95, target: 40, current: 52, confidence: "at-risk", source: intercom },
          { id: "invoice-accuracy", title: "Invoice accuracy at 99.9%", start: 99.2, target: 99.9, current: 99.8, unit: "%", decimals: 1, confidence: "on-track", source: stripe },
        ],
      },
      {
        id: "infra-cost",
        title: "Cut infrastructure cost per workspace",
        owner: { name: "Olivia Bennett" },
        keyResults: [
          { id: "compute-cost", title: "Compute cost per workspace at $3.10", start: 4.2, target: 3.1, current: 3.35, prefix: "$", decimals: 2, confidence: "on-track", source: vercel },
          { id: "idle-previews", title: "Idle preview environments under 5%", start: 22, target: 5, current: 9, unit: "%", confidence: "on-track", source: vercel },
          { id: "cold-storage", title: "Logs move to cold storage after 14 days", start: 0, target: 100, current: 100, unit: "%", confidence: "on-track", source: linear },
        ],
      },
      {
        id: "self-serve-onboarding",
        title: "Make onboarding fully self serve",
        owner: { name: "Emma Collins" },
        keyResults: [
          { id: "activation", title: "Activation within 24 hours at 45%", start: 31, target: 45, current: 38, unit: "%", confidence: "on-track", source: hubspot },
          { id: "setup-guide", title: "Setup guide completion at 70%", start: 42, target: 70, current: 51, unit: "%", confidence: "off-track", source: hubspot },
          { id: "onboarding-calls", title: "Onboarding calls down 50%", start: 0, target: 50, current: 41, unit: "%", confidence: "on-track", source: intercom },
        ],
      },
    ],
  },
  {
    id: "q4-2026",
    label: "Q4 2026",
    status: "active",
    meta: "Week 4 of 13",
    footnote: "Next check-in due Fri, Oct 30",
    objectives: [
      {
        id: "fastest-checkout",
        title: "Make checkout the fastest in the category",
        owner: { name: "Olivia Bennett" },
        keyResults: [
          { id: "checkout-latency", title: "Checkout p95 latency under 400 ms", start: 780, target: 400, current: 520, unit: " ms", confidence: "on-track", source: vercel },
          { id: "payment-success", title: "Payment success rate at 98.5%", start: 96.2, target: 98.5, current: 97.4, unit: "%", decimals: 1, confidence: "at-risk", source: stripe },
          { id: "one-click-upgrade", title: "One click upgrade live for all workspaces", start: 0, target: 100, current: 40, unit: "%", confidence: "on-track", source: linear },
        ],
      },
      {
        id: "self-serve-revenue",
        title: "Grow self serve revenue",
        owner: { name: "Ava Mitchell" },
        keyResults: [
          { id: "self-serve-mrr", title: "New self serve MRR to $180k", start: 0, target: 180, current: 112, prefix: "$", unit: "k", confidence: "on-track", source: stripe },
          { id: "trial-conversion", title: "Trial to paid conversion at 14%", start: 9.8, target: 14, current: 10.6, unit: "%", decimals: 1, confidence: "off-track", source: hubspot },
          { id: "annual-plan-mix", title: "Annual plan mix at 40%", start: 28, target: 40, current: 33, unit: "%", confidence: "at-risk", source: stripe },
        ],
      },
      {
        id: "fast-support",
        title: "Answer every customer within two hours",
        owner: { name: "Hannah Walsh" },
        keyResults: [
          { id: "first-response", title: "Median first response under 2 h", start: 5.4, target: 2, current: 2.6, unit: " h", decimals: 1, confidence: "on-track", source: intercom },
          { id: "support-csat", title: "Support CSAT at 95%", start: 89, target: 95, current: 92, unit: "%", confidence: "at-risk", source: intercom },
          { id: "aged-tickets", title: "Close the 160 aged tickets", start: 0, target: 160, current: 96, confidence: "on-track", source: linear },
        ],
      },
    ],
  },
  {
    id: "q1-2027",
    label: "Q1 2027",
    status: "planning",
    meta: "Planning",
    footnote: "Drafting opens Tue, Dec 1",
    objectives: [],
  },
];
