export interface UsagePricingLabels {
  title: string;
  subtitle: string;
  seats: string;
  requests: string;
  monthly: string;
  yearly: string;
  /** Template with {amount} for the yearly saving, e.g. "Save {amount} a year". */
  savePerYear: string;
  perMonth: string;
  billedMonthly: string;
  /** Template with {amount} for the yearly seat total. */
  billedYearly: string;
  breakdown: string;
  /** Template with {plan}. */
  planSeats: string;
  apiRequests: string;
  /** Template with {used} and {included}, e.g. "15M used, 10M included" style copy. */
  includedUsage: string;
  /** Template with {used}, {over} and {rate}. */
  overageUsage: string;
  included: string;
  yearlyBilling: string;
  /** Template with {seats} and {off}. */
  yearlyOff: string;
  estimatedTotal: string;
  beforeTax: string;
  /** Template with {plan}. */
  startWith: string;
  trialStarted: string;
  demoNote: string;
  demoTrial: string;
  undo: string;
  billingPeriod: string;
}

export interface UsagePricingProps {
  labels?: Partial<UsagePricingLabels>;
  /** Called when the trial button is pressed. */
  onStartTrial?: (plan: string) => void;
  className?: string;
}
