import type { CardBrand } from "./types";

export const digitsOnly = (value: string) => value.replace(/\D/g, "");

export function detectBrand(number: string): CardBrand {
  const d = digitsOnly(number);
  if (/^4/.test(d)) return "visa";
  if (/^(5[1-5]|2[2-7])/.test(d)) return "mastercard";
  if (/^3[47]/.test(d)) return "amex";
  if (/^(6011|65|64[4-9])/.test(d)) return "discover";
  return "unknown";
}

export const brandLabel: Record<CardBrand, string> = {
  visa: "Visa",
  mastercard: "Mastercard",
  amex: "Amex",
  discover: "Discover",
  unknown: "",
};

export const numberLength = (brand: CardBrand) => (brand === "amex" ? 15 : 16);
export const cvcLength = (brand: CardBrand) => (brand === "amex" ? 4 : 3);

/** Digit groups printed on the card and used in the input: 4 6 5 for Amex, else 4 4 4 4. */
export const groupsFor = (brand: CardBrand): number[] =>
  brand === "amex" ? [4, 6, 5] : [4, 4, 4, 4];

export function formatNumber(value: string): string {
  const brand = detectBrand(value);
  const d = digitsOnly(value).slice(0, numberLength(brand));
  const parts: string[] = [];
  let at = 0;
  for (const size of groupsFor(brand)) {
    if (at >= d.length) break;
    parts.push(d.slice(at, at + size));
    at += size;
  }
  return parts.join(" ");
}

export function formatExpiry(value: string): string {
  const d = digitsOnly(value).slice(0, 4);
  if (d.length <= 2) return d;
  return `${d.slice(0, 2)} / ${d.slice(2)}`;
}

export function luhnValid(number: string): boolean {
  const d = digitsOnly(number);
  if (d.length < 13) return false;
  let sum = 0;
  let double = false;
  for (let i = d.length - 1; i >= 0; i -= 1) {
    let n = Number(d[i]);
    if (double) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    double = !double;
  }
  return sum % 10 === 0;
}

export function expiryValid(value: string): boolean {
  const d = digitsOnly(value);
  if (d.length !== 4) return false;
  const month = Number(d.slice(0, 2));
  const year = 2000 + Number(d.slice(2));
  if (month < 1 || month > 12) return false;
  const now = new Date();
  return year > now.getFullYear() || (year === now.getFullYear() && month >= now.getMonth() + 1);
}

export interface CardErrors {
  number?: string;
  name?: string;
  expiry?: string;
  cvc?: string;
}

export function validateCard(values: {
  number: string;
  name: string;
  expiry: string;
  cvc: string;
}): CardErrors {
  const brand = detectBrand(values.number);
  const errors: CardErrors = {};
  if (digitsOnly(values.number).length !== numberLength(brand) || !luhnValid(values.number)) {
    errors.number = "Enter a valid card number";
  }
  if (!values.name.trim()) errors.name = "Enter the name on the card";
  if (!expiryValid(values.expiry)) errors.expiry = "Enter a valid expiry";
  if (digitsOnly(values.cvc).length !== cvcLength(brand)) {
    errors.cvc = `Enter the ${cvcLength(brand)} digit code`;
  }
  return errors;
}
