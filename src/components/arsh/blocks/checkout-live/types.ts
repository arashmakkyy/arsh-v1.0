export interface Plan { id: string; name: string; monthlyCents: number; blurb?: string }
export interface Addon { id: string; name: string; monthlyCents: number }
export interface Country {
  id: string; name: string; taxRate: number; taxLabel: string;
  postalPattern?: RegExp; postalHint?: string;
}
export type CouponResult =
  | { ok: true; code: string; percent: number }
  | { ok: false; message: string };
export interface CheckoutOrder {
  planId: string; seats: number; billing: "monthly" | "yearly";
  addonIds: string[]; couponCode?: string; countryId: string;
  email: string; name: string; subtotalCents: number;
  discountCents: number; taxCents: number; totalCents: number; currency: string;
}
export interface CheckoutLabels {
  expressCheckout: string; orPayWithCard: string; plan: string; monthly: string;
  yearly: string; perSeatMonth: string; seats: string; addons: string;
  billingDetails: string; email: string; nameOnCard: string; country: string;
  address: string; city: string; postalCode: string; card: string;
  useTestCard: string; cardNumber: string; expiry: string; cvc: string;
  pay: string; simulated: string; orderSummary: string; showSummary: string;
  hideSummary: string; addCoupon: string; couponCode: string; apply: string;
  subtotal: string; discount: string; dueToday: string; paidToday: string;
  billedYearly: string; billedMonthly: string; months: string; off: string;
  paymentSuccessful: string; receiptPdf: string; startOver: string;
  order: string; paidWith: string; date: string; receiptSentTo: string;
  planSuffix: string; activeFor: string; ending: string;
}
export const DEFAULT_LABELS: CheckoutLabels = {
  expressCheckout: "Express checkout", orPayWithCard: "Or pay with card",
  plan: "Plan", monthly: "Monthly", yearly: "Yearly", perSeatMonth: "per seat / mo",
  seats: "Seats", addons: "Add-ons", billingDetails: "Billing details",
  email: "Email", nameOnCard: "Name on card", country: "Country",
  address: "Address", city: "City", postalCode: "Postal code", card: "Card",
  useTestCard: "Use test card", cardNumber: "Card number", expiry: "Expiry",
  cvc: "CVC", pay: "Pay", simulated: "Simulated payment. No card is charged.",
  orderSummary: "Order summary", showSummary: "Show summary",
  hideSummary: "Hide summary", addCoupon: "Add coupon", couponCode: "Code",
  apply: "Apply", subtotal: "Subtotal", discount: "Discount",
  dueToday: "Due today", paidToday: "Paid today", billedYearly: "Billed yearly",
  billedMonthly: "Billed monthly", months: "months", off: "off",
  paymentSuccessful: "Payment successful", receiptPdf: "Receipt PDF",
  startOver: "Start over", order: "Order", paidWith: "Paid with", date: "Date",
  receiptSentTo: "Receipt sent to", planSuffix: "plan",
  activeFor: "is active for", ending: "ending",
};
export interface CheckoutLiveProps {
  plans?: Plan[]; addons?: Addon[]; countries?: Country[];
  defaultPlan?: string; defaultSeats?: number;
  defaultBilling?: "monthly" | "yearly"; defaultAddons?: string[];
  yearlyDiscount?: number; currency?: string;
  validateCoupon?: (code: string) => CouponResult | Promise<CouponResult>;
  onPay?: (order: CheckoutOrder) => void | Promise<void>;
  labels?: Partial<CheckoutLabels>; className?: string;
}
