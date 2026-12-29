import type { CSSProperties } from "react";

export type CardBrand = "visa" | "mastercard" | "amex" | "discover" | "unknown";

export interface CardMirrorSubmit {
  number: string;
  name: string;
  month: string;
  year: string;
  cvc: string;
  brand: CardBrand;
  last4: string;
}

export interface CardMirrorTestCard {
  label: string;
  number: string;
  name: string;
  expiry: string;
  cvc: string;
}

export interface CardMirrorValues {
  number: string;
  name: string;
  expiry: string;
  cvc: string;
}

export interface CardMirrorFormProps {
  /** Heading above the fields. Empty string leaves it out. */
  title?: string;
  /** Printed at the start of the card front and end of the back. */
  issuer?: string;
  submitLabel?: string;
  pendingLabel?: string;
  successLabel?: string;
  namePlaceholder?: string;
  defaultValues?: Partial<CardMirrorValues>;
  onSubmit?: (card: CardMirrorSubmit) => void | Promise<unknown>;
  onBrandChange?: (brand: CardBrand) => void;
  /** Sample cards shown as buttons under the fields. Test mode and demos only. */
  testCards?: CardMirrorTestCard[];
  /** Roll middle digits into dots on the card while the number field is blurred. */
  maskNumber?: boolean;
  /** Tilt the card toward a mouse pointer. Off with reduced motion. */
  tilt?: boolean;
  /** Typing speed multiplier for test cards. */
  speed?: number;
  /** Color of the lens around the focused printed field. Defaults to the accent. */
  accent?: string;
  className?: string;
  style?: CSSProperties;
}

export type CardField = "number" | "name" | "expiry" | "cvc";
