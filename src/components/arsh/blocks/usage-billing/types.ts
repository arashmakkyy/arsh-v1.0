export type MeterUnit = "requests" | "gigabytes" | "minutes" | "invocations" | "seats";

export interface Meter {
  id: string;
  name: string;
  unit: MeterUnit;
  used: number;
  limit: number;
  /** Overage price label, e.g. "€2 per extra million". */
  overage?: string;
}

export interface Plan {
  id: string;
  name: string;
  /** Monthly price in the billing currency. */
  price: number;
  /** Limits keyed by meter id. */
  limits: Record<string, number>;
  perks: string[];
}

export interface SpendAlert {
  id: string;
  amount: number;
  email: boolean;
  slack: boolean;
}

export interface Invoice {
  id: string;
  number: string;
  period: string;
  issued: string;
  amount: number;
  status: "paid" | "open" | "void";
}

export interface BillingPeriod {
  label: string;
  /** First day of the period (1-based month and day). */
  startMonth: number;
  startDay: number;
  days: number;
  /** 1-based current day within the period. */
  today: number;
}

export interface UsageBillingLabels {
  title: string;
  dayOf: string;
  spendSoFar: string;
  projected: string;
  budget: string;
  plan: string;
  aMonth: string;
  renews: string;
  ending: string;
  usage: string;
  resets: string;
  of: string;
  over: string;
  nearLimit: string;
  seatsLeft: string;
  upgradeTo: string;
  upgradeTitle: string;
  limitsCaption: string;
  unusedTime: string;
  dueToday: string;
  thenCharged: string;
  cancel: string;
  pay: string;
  previewOnly: string;
  close: string;
  alerts: string;
  addAlert: string;
  removeAlert: string;
  alertAmount: string;
  email: string;
  slack: string;
  invoices: string;
  download: string;
  paid: string;
  open: string;
  void: string;
  thatDay: string;
  upgraded: string;
  declined: string;
  chartSummary: string;
}

export const DEFAULT_LABELS: UsageBillingLabels = {
  title: "Usage and billing",
  dayOf: "day {today} of {days}",
  spendSoFar: "Spend so far",
  projected: "Projected",
  budget: "Budget",
  plan: "Plan",
  aMonth: "a month",
  renews: "Renews",
  ending: "ending",
  usage: "Usage",
  resets: "Resets",
  of: "of",
  over: "over",
  nearLimit: "Near limit.",
  seatsLeft: "{count} seats left",
  upgradeTo: "Upgrade to {plan}",
  upgradeTitle: "Upgrade to {plan}",
  limitsCaption: "Limits before and after the upgrade",
  unusedTime: "Unused {plan} time",
  dueToday: "Due today",
  thenCharged: "Then {price} a month. Charged to {brand} ending {last4}.",
  cancel: "Cancel",
  pay: "Pay {amount}",
  previewOnly: "Preview only. No payment is taken.",
  close: "Close",
  alerts: "Spend alerts",
  addAlert: "Add alert",
  removeAlert: "Remove alert",
  alertAmount: "Alert amount",
  email: "Email",
  slack: "Slack",
  invoices: "Invoices",
  download: "Download invoice {number}",
  paid: "Paid",
  open: "Open",
  void: "Void",
  thatDay: "that day",
  upgraded: "You are on {plan}. New limits apply right away.",
  declined: "Your card was declined. Try another payment method.",
  chartSummary:
    "Spend so far {spent}, projected {projected} against a {budget} budget.",
};

export interface UsageBillingProps {
  period?: BillingPeriod;
  daily?: number[];
  budget?: number;
  meters?: Meter[];
  plan?: Plan;
  upgrade?: Plan | null;
  defaultAlerts?: SpendAlert[];
  onAlertsChange?: (alerts: SpendAlert[]) => void;
  invoices?: Invoice[];
  payment?: { brand: string; last4: string; expires: string };
  onUpgrade?: (plan: Plan) => Promise<void> | void;
  onDownloadInvoice?: (invoice: Invoice) => Promise<void> | void;
  currency?: string;
  labels?: Partial<UsageBillingLabels>;
  className?: string;
}
