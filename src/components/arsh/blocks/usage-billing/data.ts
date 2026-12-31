import type { BillingPeriod, Invoice, Meter, Plan, SpendAlert } from "./types";

export const billingPeriod: BillingPeriod = {
  label: "Sep 1 to Sep 30",
  startMonth: 9,
  startDay: 1,
  days: 30,
  today: 24,
};

/** Usage charges per day, Sep 1–24. Sums to €1,184.80. */
export const dailySpend: number[] = [
  38.96, 40.54, 37.34, 43.83, 53.28, 29.22, 25.97, 48.7, 48.7, 51.95, 55.19,
  58.44, 34.09, 30.84, 55.19, 56.82, 63.34, 60.1, 64.8, 38.96, 34.09, 66.56,
  69.81, 78.08,
];

export const meters: Meter[] = [
  {
    id: "api-requests",
    name: "API requests",
    unit: "requests",
    used: 8_420_000,
    limit: 10_000_000,
    overage: "€2 per extra million",
  },
  {
    id: "bandwidth",
    name: "Bandwidth",
    unit: "gigabytes",
    used: 1840,
    limit: 2000,
    overage: "€0.08 per extra GB",
  },
  {
    id: "build-minutes",
    name: "Build minutes",
    unit: "minutes",
    used: 3120,
    limit: 6000,
    overage: "€0.01 per extra minute",
  },
  {
    id: "function-invocations",
    name: "Function invocations",
    unit: "invocations",
    used: 21_400_000,
    limit: 50_000_000,
    overage: "€0.60 per extra million",
  },
  {
    id: "seats",
    name: "Seats",
    unit: "seats",
    used: 18,
    limit: 20,
    overage: "€19 per extra seat",
  },
];

export const currentPlan: Plan = {
  id: "pro",
  name: "Pro",
  price: 249,
  limits: {
    "api-requests": 10_000_000,
    bandwidth: 2000,
    "build-minutes": 6000,
    "function-invocations": 50_000_000,
    seats: 20,
  },
  perks: ["Priority support"],
};

export const upgradePlan: Plan = {
  id: "scale",
  name: "Scale",
  price: 699,
  limits: {
    "api-requests": 25_000_000,
    bandwidth: 5000,
    "build-minutes": 12_000,
    "function-invocations": 100_000_000,
    seats: 50,
  },
  perks: ["Priority support", "30 day log retention", "SAML single sign-on"],
};

export const spendAlerts: SpendAlert[] = [
  { id: "alert-1000", amount: 1000, email: true, slack: true },
  { id: "alert-1500", amount: 1500, email: true, slack: false },
];

export const invoices: Invoice[] = [
  {
    id: "inv-aug",
    number: "INV-1042",
    period: "Aug 1 – Aug 31",
    issued: "Sep 1",
    amount: 1286.4,
    status: "paid",
  },
  {
    id: "inv-jul",
    number: "INV-1017",
    period: "Jul 1 – Jul 31",
    issued: "Aug 1",
    amount: 1194.05,
    status: "paid",
  },
  {
    id: "inv-jun",
    number: "INV-0991",
    period: "Jun 1 – Jun 30",
    issued: "Jul 1",
    amount: 1102.77,
    status: "paid",
  },
];

export const paymentMethod = { brand: "Visa", last4: "4242", expires: "08/28" };

/* ── Formatting helpers ─────────────────────────────────────────────── */

export function money(currency: string, value: number, decimals = 2): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

function trim(value: number, decimals: number): string {
  let text = value.toFixed(decimals);
  if (text.includes(".")) text = text.replace(/\.?0+$/, "");
  const [whole, fraction] = text.split(".");
  const grouped = (whole as string).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return fraction ? `${grouped}.${fraction}` : grouped;
}

/** Format a meter value the way the reference does: 8.42M, 1.84 TB, 3,120 min. */
export function formatMeter(meter: Meter, value: number): string {
  switch (meter.unit) {
    case "requests":
    case "invocations":
      return value >= 1_000_000
        ? `${trim(value / 1_000_000, 2)}M`
        : trim(value, 0);
    case "gigabytes":
      return value >= 1000 ? `${trim(value / 1000, 2)} TB` : `${trim(value, 0)} GB`;
    case "minutes":
      return `${trim(value, 0)} min`;
    case "seats":
      return `${trim(value, 0)} seats`;
  }
}

export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    String(values[key] ?? `{${key}}`),
  );
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "Sep 19" for a 0-based day offset from the period start. */
export function dayLabel(period: BillingPeriod, dayIndex: number): string {
  const date = new Date(Date.UTC(2026, period.startMonth - 1, period.startDay + dayIndex));
  return `${MONTHS[date.getUTCMonth()]} ${date.getUTCDate()}`;
}

export interface SpendStats {
  spent: number;
  projected: number;
  cumulative: number[];
}

export function spendStats(daily: number[], period: BillingPeriod): SpendStats {
  const cumulative: number[] = [];
  let sum = 0;
  for (const value of daily) {
    sum += value;
    cumulative.push(sum);
  }
  const last7 = daily.slice(-7);
  const avg = last7.length ? last7.reduce((a, b) => a + b, 0) / last7.length : 0;
  const remaining = Math.max(0, period.days - daily.length);
  return { spent: sum, projected: sum + avg * remaining, cumulative };
}

