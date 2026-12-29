import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronDown, Plus, X } from "lucide-react";
import { cn } from "./cn";
import { RollingMoney } from "./money";
import { motionTokens, pickTransition } from "./motion";
import type { CheckoutLabels } from "./types";

export interface SummaryLine { id: string; name: string; sub?: string; cents: number }
export interface Totals {
  lines: SummaryLine[]; subtotal: number; discount: number;
  tax: number; total: number; taxLabel: string;
}
interface Props {
  labels: CheckoutLabels; totals: Totals; currency: string;
  coupon: { code: string; percent: number } | null;
  couponOpen: boolean; couponInput: string; couponError?: string; couponBusy: boolean;
  onCouponOpen: () => void; onCouponInput: (v: string) => void;
  onCouponApply: () => void; onCouponRemove: () => void; onCouponClose: () => void;
  paid: boolean; summaryOpen: boolean; onToggleSummary: () => void;
}

function Line({ line, currency, labels }: { line: SummaryLine; currency: string; labels: CheckoutLabels }) {
  void labels;
  return (
    <div className="flex items-start justify-between gap-4 border-b border-border-subtle py-3 first:pt-0">
      <div className="min-w-0">
        <p className="font-medium text-foreground" dir="auto">{line.name}</p>
        {line.sub ? <p className="text-xs leading-[17px] text-muted" dir="auto">{line.sub}</p> : null}
      </div>
      <RollingMoney cents={line.cents} currency={currency} className="shrink-0 font-medium" />
    </div>
  );
}

export function Summary(p: Props) {
  const reduced = useReducedMotion();
  const t = p.totals;
  const body = (
    <div className="pt-[18px]">
      {t.lines.map((l) => <Line key={l.id} line={l} currency={p.currency} labels={p.labels} />)}
      {!p.paid ? (
        <div className="border-b border-border-subtle py-3">
          {p.coupon ? (
            <span className="inline-flex h-7 items-center gap-2 rounded-full border border-accent/25 bg-accent/5 ps-3 pe-1.5 text-xs">
              <bdi dir="ltr" className="font-medium text-accent">{p.coupon.code}</bdi>
              <span className="font-medium text-success">{p.coupon.percent}% {p.labels.off}</span>
              <button type="button" onClick={p.onCouponRemove} aria-label="Remove coupon"
                className="grid size-5 place-items-center rounded-full text-muted hover:text-foreground">
                <X className="size-3.5" />
              </button>
            </span>
          ) : p.couponOpen ? (
            <div>
              <div className="flex gap-2">
                <input autoFocus value={p.couponInput} dir="ltr"
                  onChange={(e) => p.onCouponInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") { e.preventDefault(); p.onCouponApply(); }
                    if (e.key === "Escape") p.onCouponClose();
                  }}
                  placeholder={p.labels.couponCode} aria-label={p.labels.couponCode}
                  aria-invalid={!!p.couponError}
                  className="h-9 min-w-0 flex-1 rounded-xl border border-accent bg-surface px-3 text-[13px] outline-none placeholder:text-muted" />
                <button type="button" disabled={!p.couponInput.trim() || p.couponBusy}
                  onClick={p.onCouponApply}
                  className="h-9 shrink-0 rounded-xl bg-accent px-4 font-medium text-white transition-opacity disabled:opacity-45">
                  {p.labels.apply}
                </button>
              </div>
              {p.couponError ? <p role="alert" className="mt-1.5 text-xs text-danger">{p.couponError}</p> : null}
            </div>
          ) : (
            <button type="button" onClick={p.onCouponOpen}
              className="flex items-center gap-1.5 font-medium text-muted transition-colors hover:text-foreground">
              <Plus className="size-4" /> {p.labels.addCoupon}
            </button>
          )}
        </div>
      ) : null}
      <dl className="grid gap-2.5 pt-4">
        <div className="flex justify-between gap-4">
          <dt className="text-muted">{p.labels.subtotal}</dt>
          <dd><RollingMoney cents={t.subtotal} currency={p.currency} /></dd>
        </div>
        <AnimatePresence initial={false}>
          {p.coupon && t.discount > 0 ? (
            <motion.div key="discount" className="flex justify-between gap-4 overflow-hidden"
              initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={pickTransition(reduced, motionTokens.spring.smooth)}>
              <dt className="text-muted">{p.labels.discount}<bdi dir="ltr">{p.coupon.code}</bdi></dt>
              <dd className="font-medium text-success">
                −<RollingMoney cents={t.discount} currency={p.currency} />
              </dd>
            </motion.div>
          ) : null}
        </AnimatePresence>
        <div className="flex justify-between gap-4">
          <dt className="text-muted">{t.taxLabel}</dt>
          <dd><RollingMoney cents={t.tax} currency={p.currency} /></dd>
        </div>
        <div className={cn("mt-1 flex justify-between gap-4 border-t border-border-subtle pt-3.5")}>
          <dt className="font-medium">{p.paid ? p.labels.paidToday : p.labels.dueToday}</dt>
          <dd className="font-semibold">
            <RollingMoney cents={t.total} currency={p.currency} />
          </dd>
        </div>
      </dl>
    </div>
  );
  if (p.paid) return body;
  return (
    <aside aria-label={p.labels.orderSummary}
      className="h-fit rounded-3xl border border-border-subtle bg-surface-muted p-5 @min-[760px]:sticky @min-[760px]:top-8">
      <h3 className="hidden text-[15px] font-semibold leading-[17px] @min-[760px]:block">
        {p.labels.orderSummary}
      </h3>
      <button type="button" onClick={p.onToggleSummary} aria-expanded={p.summaryOpen}
        className="flex h-[18px] w-full items-center justify-center gap-2 @min-[760px]:hidden">
        <span className="font-medium text-accent">
          {p.summaryOpen ? p.labels.hideSummary : p.labels.showSummary}
        </span>
        <ChevronDown className={cn("size-4 text-muted transition-transform", p.summaryOpen && "rotate-180")} />
        <RollingMoney cents={t.total} currency={p.currency} className="font-medium" />
      </button>
      <div className={cn(p.summaryOpen ? "block" : "hidden", "@min-[760px]:block")}>{body}</div>
    </aside>
  );
}
