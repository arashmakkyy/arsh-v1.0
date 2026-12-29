import { Check, Download, RotateCcw } from "lucide-react";
import { Summary, type Totals } from "./summary";
import type { CheckoutLabels } from "./types";

export interface ReceiptInfo {
  orderId: string; paidWith: string; date: string; email: string;
  planName: string; seats: number;
}
export function Receipt({ labels, totals, currency, coupon, info, onStartOver }: {
  labels: CheckoutLabels; totals: Totals; currency: string;
  coupon: { code: string; percent: number } | null;
  info: ReceiptInfo; onStartOver: () => void;
}) {
  const noop = () => {};
  const meta: Array<[string, string]> = [
    [labels.order, info.orderId],
    [labels.paidWith, info.paidWith],
    [labels.date, info.date],
    [labels.receiptSentTo, info.email],
  ];
  return (
    <div className="mx-auto w-full max-w-[380px] rounded-3xl border border-border-subtle bg-surface p-5">
      <span className="grid size-10 place-items-center rounded-full bg-success/15 text-success">
        <Check className="size-5" />
      </span>
      <h3 tabIndex={-1} data-receipt-heading
        className="mt-3 text-[15px] font-semibold leading-5 outline-none">
        {labels.paymentSuccessful}
      </h3>
      <p className="mt-0.5 text-muted">
        {info.planName} {labels.activeFor} {info.seats} {labels.seats.toLowerCase()}.
      </p>
      <Summary labels={labels} totals={totals} currency={currency} coupon={coupon}
        couponOpen={false} couponInput="" couponBusy={false} paid summaryOpen
        onCouponOpen={noop} onCouponInput={noop} onCouponApply={noop}
        onCouponRemove={noop} onCouponClose={noop} onToggleSummary={noop} />
      <dl className="mt-3.5 grid gap-2 border-t border-dashed border-border pt-4">
        {meta.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4">
            <dt className="text-muted">{k}</dt>
            <dd className="truncate font-medium" dir="auto">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-5 flex items-center gap-2">
        <button type="button" onClick={() => window.print()}
          className="flex h-8 items-center gap-1.5 rounded-full border border-border bg-surface px-3 font-medium transition-colors hover:border-border-strong">
          <Download className="size-4" /> {labels.receiptPdf}
        </button>
        <button type="button" onClick={onStartOver}
          className="flex h-8 items-center gap-1.5 rounded-full px-3 font-medium text-muted transition-colors hover:bg-surface-muted hover:text-foreground">
          <RotateCcw className="size-4" /> {labels.startOver}
        </button>
      </div>
    </div>
  );
}
