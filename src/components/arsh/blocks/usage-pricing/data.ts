export const SEAT_STOPS = [
  1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 18, 20, 25, 30, 35, 40, 45, 50, 60, 75, 100, 150, 200,
];

/** Monthly API requests, in millions. */
export const REQUEST_STOPS = [
  0.1, 0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4, 5, 6, 7.5, 10, 12.5, 15, 20, 25, 30, 40,
  50, 60, 75, 100, 150, 200,
];

export interface PlanFeature {
  label: string;
  value?: string;
  /** True when the feature is introduced by this plan (rendered in foreground). */
  fresh?: boolean;
}

export interface Plan {
  name: string;
  /** USD per seat per month, billed monthly. */
  seatRate: number;
  /** USD off per seat per month on yearly billing. */
  yearlyOff: number;
  /** Included monthly requests, in millions. */
  includedMillions: number;
  /** USD per extra million requests. */
  overageRate: number;
  /** Seat ceiling for this plan (Infinity for the top plan). */
  maxSeats: number;
  /** Request ceiling in millions for this plan. */
  maxMillions: number;
  features: PlanFeature[];
}

export const PLANS: Plan[] = [
  {
    name: "Starter",
    seatRate: 12,
    yearlyOff: 2,
    includedMillions: 1,
    overageRate: 8,
    maxSeats: 5,
    maxMillions: 2,
    features: [
      { label: "Request logs", value: "7 days", fresh: true },
      { label: "Rate limit", value: "100 req/s", fresh: true },
      { label: "Support", value: "Email", fresh: true },
    ],
  },
  {
    name: "Growth",
    seatRate: 24,
    yearlyOff: 4,
    includedMillions: 10,
    overageRate: 4,
    maxSeats: 40,
    maxMillions: 25,
    features: [
      { label: "Custom domains", value: "Up to 10", fresh: true },
      { label: "Audit log", value: "90 days", fresh: true },
      { label: "Request logs", value: "30 days" },
      { label: "Rate limit", value: "1,000 req/s" },
      { label: "Support", value: "Priority" },
    ],
  },
  {
    name: "Scale",
    seatRate: 38,
    yearlyOff: 6,
    includedMillions: 50,
    overageRate: 2,
    maxSeats: Infinity,
    maxMillions: Infinity,
    features: [
      { label: "SAML SSO and SCIM", fresh: true },
      { label: "Uptime SLA", value: "99.99%", fresh: true },
      { label: "Custom domains", value: "Unlimited" },
      { label: "Audit log", value: "2 years" },
      { label: "Request logs", value: "13 months" },
      { label: "Rate limit", value: "10,000 req/s" },
      { label: "Support", value: "Named engineer" },
    ],
  },
];

export function planIndexFor(seats: number, millions: number): number {
  const index = PLANS.findIndex((plan) => seats <= plan.maxSeats && millions <= plan.maxMillions);
  return index === -1 ? PLANS.length - 1 : index;
}

export function formatMillions(millions: number): string {
  if (millions < 1) return `${Math.round(millions * 1000)}k`;
  return `${millions}M`;
}

export function formatMoney(amount: number): string {
  return `$${amount.toLocaleString("en-US")}`;
}
