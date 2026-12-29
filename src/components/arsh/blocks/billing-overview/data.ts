import type { BillingInvoice, BillingPeriod, BillingPlan, PlanId } from "./types";

export const PLANS: BillingPlan[] = [
  { id: "starter", name: "Starter", monthly: 49, yearlyMonthly: 39, seats: 5, apiCalls: 250_000, apiLabel: "250K", storageGb: 25, features: "5 seats \u00b7 250K API calls \u00b7 25 GB" },
  { id: "growth", name: "Growth", monthly: 199, yearlyMonthly: 159, seats: 15, apiCalls: 1_000_000, apiLabel: "1M", storageGb: 100, features: "15 seats \u00b7 1M API calls \u00b7 100 GB" },
  { id: "scale", name: "Scale", monthly: 499, yearlyMonthly: 399, seats: 50, apiCalls: 5_000_000, apiLabel: "5M", storageGb: 500, features: "50 seats \u00b7 5M API calls \u00b7 500 GB" },
];

export const planById = (id: PlanId): BillingPlan => PLANS.find((p) => p.id === id) ?? PLANS[1]!;

export const INITIAL_INVOICES: BillingInvoice[] = [
  { id: "inv-growth-sep", date: "Sep 14, 2026", title: "Growth plan", detail: "Sep 14 \u2013 Oct 13", amount: 199, status: "paid" },
  { id: "inv-log", date: "Sep 3, 2026", title: "Log retention add-on", detail: "Card declined by the bank", amount: 36, status: "failed" },
  { id: "inv-workshop", date: "Aug 28, 2026", title: "Onboarding workshop", detail: "Bank transfer, due Sep 27", amount: 600, status: "due" },
  { id: "inv-growth-aug", date: "Aug 14, 2026", title: "Growth plan", detail: "Aug 14 \u2013 Sep 13", amount: 199, status: "paid" },
];

export const money = (n: number, cents = false): string =>
  `$${n.toLocaleString("en-US", { minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 })}`;

export const DAYS_LEFT = 22;
export const PERIOD_DAYS = 30;

export interface Quote {
  due: number;
  note: string;
  confirmLabel: string;
  isCurrent: boolean;
}

export function quoteFor(current: BillingPlan, currentPeriod: BillingPeriod, sel: BillingPlan, period: BillingPeriod): Quote {
  const credit = (current.monthly * DAYS_LEFT) / PERIOD_DAYS;
  if (sel.id === current.id && period === currentPeriod)
    return { due: 0, note: "This is your current plan", confirmLabel: `Keep ${sel.name}`, isCurrent: true };
  if (period === "yearly") {
    const due = Math.max(0, sel.yearlyMonthly * 12 - credit);
    return {
      due,
      note: `Renews Sep 22, 2027 · ${money(credit, true)} credited`,
      confirmLabel: sel.id === current.id ? "Switch to yearly" : `Upgrade to ${sel.name}`,
      isCurrent: false,
    };
  }
  const due = Math.max(0, ((sel.monthly - current.monthly) * DAYS_LEFT) / PERIOD_DAYS);
  return { due, note: `Prorated for ${DAYS_LEFT} days`, confirmLabel: `Upgrade to ${sel.name}`, isCurrent: false };
}

