import type { Addon, Country, CouponResult, Plan } from "./types";
export const SAMPLE_PLANS: Plan[] = [
  { id: "starter", name: "Starter", monthlyCents: 1200, blurb: "For small teams" },
  { id: "team", name: "Team", monthlyCents: 2400, blurb: "For growing teams" },
  { id: "business", name: "Business", monthlyCents: 4200, blurb: "For larger orgs" },
];
export const SAMPLE_ADDONS: Addon[] = [
  { id: "support", name: "Priority support", monthlyCents: 4900 },
  { id: "sso", name: "SSO and SCIM", monthlyCents: 9900 },
  { id: "audit", name: "Extended audit log", monthlyCents: 2900 },
];
export const SAMPLE_COUNTRIES: Country[] = [
  { id: "DE", name: "Germany", taxRate: 0.19, taxLabel: "VAT 19%", postalPattern: /^\d{5}$/, postalHint: "Enter a 5-digit postal code." },
  { id: "US", name: "United States", taxRate: 0, taxLabel: "Tax 0%", postalPattern: /^\d{5}(-\d{4})?$/, postalHint: "Enter a ZIP code." },
  { id: "GB", name: "United Kingdom", taxRate: 0.2, taxLabel: "VAT 20%", postalPattern: /^[A-Za-z]{1,2}\d[A-Za-z\d]?\s*\d[A-Za-z]{2}$/, postalHint: "Enter a valid postcode." },
  { id: "CH", name: "Switzerland", taxRate: 0.081, taxLabel: "VAT 8.1%", postalPattern: /^\d{4}$/, postalHint: "Enter a 4-digit postal code." },
  { id: "CA", name: "Canada", taxRate: 0.13, taxLabel: "HST 13%", postalPattern: /^[A-Za-z]\d[A-Za-z][ -]?\d[A-Za-z]\d$/, postalHint: "Enter a valid postal code." },
  { id: "AU", name: "Australia", taxRate: 0.1, taxLabel: "GST 10%", postalPattern: /^\d{4}$/, postalHint: "Enter a 4-digit postcode." },
];
export function sampleCoupon(code: string): CouponResult {
  const c = code.trim().toUpperCase();
  if (c === "LAUNCH20") return { ok: true, code: c, percent: 20 };
  if (c === "TEAM10") return { ok: true, code: c, percent: 10 };
  return { ok: false, message: "That code is not valid." };
}
