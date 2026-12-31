export const STOPS = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20, 25, 30, 40, 50, 60, 75, 100,
  150, 200, 250,
] as const;

export type Billing = "monthly" | "yearly";
export type PlanId = "starter" | "team" | "business";

export interface Plan {
  id: PlanId;
  name: string;
  monthly: number;
  yearly: number;
  maxSeats?: number;
  storagePerSeat?: number;
}

export const PLANS: Plan[] = [
  { id: "starter", name: "Starter", monthly: 10, yearly: 8, maxSeats: 10, storagePerSeat: 5 },
  { id: "team", name: "Team", monthly: 20, yearly: 16, storagePerSeat: 20 },
  { id: "business", name: "Business", monthly: 35, yearly: 28 },
];

export function recommend(seats: number): PlanId {
  if (seats <= 5) return "starter";
  if (seats < 50) return "team";
  return "business";
}

/** Per-seat price after the volume discount (Team/Business only). */
export function seatPrice(plan: Plan, billing: Billing, seats: number): number {
  const base = billing === "yearly" ? plan.yearly : plan.monthly;
  if (plan.id === "starter") return base;
  const off = seats >= 100 ? 4 : seats >= 25 ? 2 : 0;
  return base - off;
}

export function planTotal(plan: Plan, billing: Billing, seats: number): number {
  const months = billing === "yearly" ? 12 : 1;
  return seatPrice(plan, billing, seats) * seats * months;
}

/** Yearly saving versus paying monthly for a year. */
export function yearlySaving(plan: Plan, seats: number): number {
  return planTotal(plan, "monthly", seats) * 12 - planTotal(plan, "yearly", seats);
}

export function planFeatures(plan: Plan, billing: Billing, seats: number): string[] {
  const volume =
    plan.id !== "starter" && seats >= 25
      ? [`Volume pricing, $${seats >= 100 ? 4 : 2} off each seat`]
      : [];
  if (plan.id === "starter") {
    return [
      "Unlimited projects and docs",
      `${(plan.storagePerSeat ?? 0) * seats} GB shared storage`,
      "30 days of version history",
      "Email support",
    ];
  }
  if (plan.id === "team") {
    return [
      "Everything in Starter",
      `${(plan.storagePerSeat ?? 0) * seats} GB shared storage`,
      "Google and Microsoft sign-in",
      ...volume,
      ...(billing === "yearly" ? ["Guided onboarding session"] : []),
    ];
  }
  return [
    "Everything in Team",
    "SAML SSO and SCIM provisioning",
    "Audit log with 1 year retention",
    ...volume,
    ...(seats >= 100 ? ["Named success manager"] : []),
    "99.95% uptime commitment",
  ];
}

export function money(value: number): string {
  return `$${value.toLocaleString("en-US")}`;
}
