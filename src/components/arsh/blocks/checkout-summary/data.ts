import type { CheckoutSummaryLabels, CheckoutSummaryProps } from "./types";

export const defaultLabels: CheckoutSummaryLabels = {
  promoCode: "Promo code",
  apply: "Apply",
  applied: "applied",
  removeCode: "Remove code",
  subtotal: "Subtotal",
  total: "Total",
  processing: "Processing",
  tryAgain: "Try again",
};

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** Built-in sample order, used when no item is passed. */
export const sampleProps: Required<
  Pick<CheckoutSummaryProps, "item" | "adjustments" | "tax" | "secureNote">
> &
  Pick<CheckoutSummaryProps, "coupon" | "onPay"> = {
  item: {
    name: "Field notes, yearly",
    description: "Unlimited notebooks and sync",
    price: 96,
    period: "per year",
  },
  adjustments: [{ id: "yearly", label: "Yearly discount", amount: -24 }],
  tax: { label: "Sales tax (8.5%)", rate: 0.085 },
  secureNote: "Simulated payment",
  coupon: {
    placeholder: "Try WELCOME10",
    onApply: async (code) => {
      await wait(700);
      if (code.trim().toUpperCase() === "WELCOME10") {
        return { ok: true, code: "WELCOME10", label: "Welcome, 10% off", amount: 7.2 };
      }
      return { ok: false, message: "Invalid code. Try WELCOME10." };
    },
  },
  onPay: async () => {
    await wait(1400);
  },
};

export function formatAmount(amount: number, currency: string, decimals: number): string {
  const sign = amount < 0 ? "−" : "";
  const abs = Math.abs(amount).toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return `${sign}${currency}${abs}`;
}
