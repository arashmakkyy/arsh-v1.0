export type BillingPeriod = "monthly" | "yearly";
export type PlanId = "starter" | "growth" | "scale";
export type InvoiceStatus = "paid" | "failed" | "due";

export interface BillingPlan {
  id: PlanId;
  name: string;
  monthly: number;
  yearlyMonthly: number;
  seats: number;
  apiCalls: number;
  apiLabel: string;
  storageGb: number;
  features: string;
}

export interface BillingInvoice {
  id: string;
  date: string;
  title: string;
  detail: string;
  amount: number;
  status: InvoiceStatus;
}

export interface BillingOverviewLabels {
  title: string;
  workspace: string;
  currentPlan: string;
  billedMonthly: string;
  billedYearly: string;
  perMonth: string;
  upgrade: string;
  changePlan: string;
  paymentMethod: string;
  business: string;
  cardEnding: string;
  expires: string;
  update: string;
  usage: string;
  usagePeriod: string;
  seats: string;
  apiCalls: string;
  storage: string;
  nearLimit: string;
  invoices: string;
  contact: string;
  yearlySaves: string;
  monthly: string;
  yearly: string;
  current: string;
  billedMonthlyShort: string;
  aYear: string;
  dueToday: string;
  cancel: string;
  cardNumber: string;
  expiry: string;
  securityCode: string;
  saveCard: string;
  payNow: string;
  paid: string;
  failed: string;
  due: string;
}

export const DEFAULT_LABELS: BillingOverviewLabels = {
  title: "Billing",
  workspace: "Fieldnote Labs \u00b7 Demo",
  currentPlan: "Current plan",
  billedMonthly: "Billed monthly",
  billedYearly: "Billed yearly",
  perMonth: "/ month",
  upgrade: "Upgrade",
  changePlan: "Change plan",
  paymentMethod: "Payment method",
  business: "Business",
  cardEnding: "Card ending",
  expires: "Expires",
  update: "Update",
  usage: "Usage this period",
  usagePeriod: "Sep 14 \u2013 Oct 13",
  seats: "Seats",
  apiCalls: "API calls",
  storage: "Storage",
  nearLimit: "Near limit",
  invoices: "Invoices",
  contact: "Emma Collins",
  yearlySaves: "Yearly billing saves 20%",
  monthly: "Monthly",
  yearly: "Yearly",
  current: "Current",
  billedMonthlyShort: "Billed monthly",
  aYear: "a year",
  dueToday: "Due today",
  cancel: "Cancel",
  cardNumber: "Card number",
  expiry: "Expiry",
  securityCode: "Security code",
  saveCard: "Save card",
  payNow: "Pay now",
  paid: "Paid",
  failed: "Failed",
  due: "Due",
};

export interface BillingOverviewProps {
  labels?: Partial<BillingOverviewLabels>;
  className?: string;
  onPlanChange?: (plan: BillingPlan, period: BillingPeriod, dueToday: number) => void;
  onCardSave?: (last4: string, expiry: string) => void;
  onPayInvoice?: (invoice: BillingInvoice) => void;
  onDownloadInvoice?: (invoice: BillingInvoice) => void;
}
