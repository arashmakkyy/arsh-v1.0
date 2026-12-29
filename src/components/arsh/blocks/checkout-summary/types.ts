import type { ReactNode } from "react";

export interface CheckoutSummaryItem {
  name: string;
  description?: string;
  price: number;
  period?: string;
  media?: ReactNode;
}

export interface CheckoutSummaryLine {
  id: string;
  label: string;
  amount: number;
  note?: string;
}

export type CheckoutCouponResult =
  | { ok: true; code: string; label?: string; amount: number }
  | { ok: false; message: string };

export interface CheckoutSummaryLabels {
  promoCode: string;
  apply: string;
  applied: string;
  removeCode: string;
  subtotal: string;
  total: string;
  processing: string;
  tryAgain: string;
}

export interface CheckoutSummaryProps {
  item?: CheckoutSummaryItem;
  adjustments?: CheckoutSummaryLine[];
  coupon?: {
    onApply: (code: string) => Promise<CheckoutCouponResult>;
    placeholder?: string;
  };
  tax?: { label: string; rate?: number; note?: string };
  currency?: string;
  title?: string;
  payLabel?: (total: string) => string;
  onPay?: () => Promise<void>;
  form?: { action: string; fields?: Record<string, string> };
  secureNote?: ReactNode;
  successLabel?: string;
  disabled?: boolean;
  footnote?: ReactNode;
  labels?: Partial<CheckoutSummaryLabels>;
  className?: string;
}
