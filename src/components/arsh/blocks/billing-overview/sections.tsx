import { motion, useReducedMotion } from "motion/react";
import { AlertTriangle, Check, Clock, Download, XCircle } from "lucide-react";
import { money } from "./data";
import { cn } from "./cn";
import { motionTokens, pickTransition } from "./motion";
import { Avatar, Bidi, Btn, Rolling, SectionTitle } from "./parts";
import type { BillingInvoice, BillingOverviewLabels, BillingPlan, InvoiceStatus } from "./types";

interface Meter {
  label: string;
  used: string;
  limit: string;
  pct: number;
  foot: string;
  warn?: boolean;
}

export function UsageSection({ labels, plan }: { labels: BillingOverviewLabels; plan: BillingPlan }) {
  const reduced = useReducedMotion();
  const seatsPct = Math.round((12 / plan.seats) * 100);
  const apiPct = Math.round((912_480 / plan.apiCalls) * 100);
  const storagePct = Math.round((38.4 / plan.storageGb) * 100);
  const meters: Meter[] = [
    {
      label: labels.seats,
      used: "12",
      limit: String(plan.seats),
      pct: seatsPct,
      foot: `${seatsPct}% used · ${plan.seats - 12} seats left`,
    },
    {
      label: labels.apiCalls,
      used: "912,480",
      limit: plan.apiLabel,
      pct: apiPct,
      foot: `${apiPct}% used · ${(plan.apiCalls - 912_480).toLocaleString("en-US")} calls left`,
      warn: apiPct >= 85,
    },
    {
      label: labels.storage,
      used: "38.4 GB",
      limit: `${plan.storageGb} GB`,
      pct: storagePct,
      foot: `${storagePct}% used · ${(plan.storageGb - 38.4).toFixed(1)} GB left`,
    },
  ];
  return (
    <section className="border-t border-border px-5 py-4 @max-[780px]:px-4" aria-label={labels.usage}>
      <div className="flex items-start justify-between gap-4">
        <SectionTitle>{labels.usage}</SectionTitle>
        <span className="text-xs text-muted">
          <Bidi>{labels.usagePeriod}</Bidi>
        </span>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-6 @max-[700px]:grid-cols-1 @max-[700px]:gap-4">
        {meters.map((m, i) => (
          <div key={m.label} className="min-w-0">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[13px] text-secondary">{m.label}</p>
              {m.warn && (
                <span className="inline-flex h-[22px] items-center gap-1 rounded-full border border-warning/35 bg-warning/10 px-2 text-[11px] font-medium text-warning">
                  <AlertTriangle className="size-3" aria-hidden />
                  {labels.nearLimit}
                </span>
              )}
            </div>
            <p className="mt-1.5 flex justify-start text-sm font-medium"><span dir="ltr" className="[unicode-bidi:isolate]">
              <Rolling value={m.used} />{" "}
              <span className="text-[13px] font-normal text-muted">
                <Bidi>of {m.limit}</Bidi>
              </span></span>
            </p>
            <div
              className="mt-2.5 h-[3px] overflow-hidden rounded-full bg-surface-muted dark:bg-border"
              role="progressbar"
              aria-valuenow={m.pct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={m.label}
            >
              <motion.div
                className="h-full rounded-full bg-accent"
                initial={{ width: reduced ? `${m.pct}%` : "0%" }}
                whileInView={{ width: `${m.pct}%` }}
                viewport={{ once: true, amount: 0.3 }}
                animate={{ width: `${m.pct}%` }}
                transition={pickTransition(reduced, { ...motionTokens.spring.gentle, delay: i * 0.08 })}
              />
            </div>
            <p className="mt-2 hidden text-xs text-muted @min-[701px]:block">
              <Bidi>{m.foot}</Bidi>
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

const STATUS: Record<InvoiceStatus, { icon: typeof Check; cls: string }> = {
  paid: { icon: Check, cls: "border-success/35 bg-success/10 text-success" },
  failed: { icon: XCircle, cls: "border-danger/35 bg-danger/10 text-danger" },
  due: { icon: Clock, cls: "border-warning/35 bg-warning/10 text-warning" },
};

interface InvoiceProps {
  labels: BillingOverviewLabels;
  invoices: BillingInvoice[];
  announcement: string | null;
  onPay: (inv: BillingInvoice) => void;
  onDownload: (inv: BillingInvoice) => void;
}

export function InvoicesSection({ labels, invoices, announcement, onPay, onDownload }: InvoiceProps) {
  const statusLabel = (s: InvoiceStatus) => (s === "paid" ? labels.paid : s === "failed" ? labels.failed : labels.due);
  return (
    <section className="border-t border-border px-5 py-4 @max-[780px]:px-4" aria-label={labels.invoices}>
      <div className="flex items-center justify-between gap-4">
        <SectionTitle>{labels.invoices}</SectionTitle>
        <span className="flex items-center gap-2 text-xs text-muted">
          <Avatar />
          <Bidi>{labels.contact}</Bidi>
        </span>
      </div>
      <div className="mt-2">
        {invoices.map((inv) => {
          const S = STATUS[inv.status];
          return (
            <div
              key={inv.id}
              className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border-subtle px-3 py-2 first:border-t-0 @min-[701px]:grid @min-[701px]:grid-cols-[84px_minmax(0,1fr)_88px_auto_auto] @max-[700px]:px-2"
            >
              <span className="text-[13px] whitespace-nowrap text-secondary @max-[700px]:order-3">
                <Bidi>{inv.date}</Bidi>
              </span>
              <span className="min-w-0 @max-[700px]:order-1 @max-[700px]:basis-[calc(100%-104px)]">
                <span className="block truncate text-[13px] font-medium">
                  <Bidi>{inv.title}</Bidi>
                </span>
                <span className="mt-px block truncate text-xs text-muted">
                  <Bidi>{inv.detail}</Bidi>
                </span>
              </span>
              <span className="text-end text-[13px] font-medium @max-[700px]:order-2">
                <Bidi>{money(inv.amount, true)}</Bidi>
              </span>
              <span className="flex items-center gap-2 @max-[700px]:order-4 @max-[700px]:ms-auto @max-[700px]:justify-end">
                <span
                  className={cn(
                    "inline-flex h-[22px] items-center gap-1 rounded-full border px-2 text-[11px] font-medium",
                    S.cls,
                  )}
                >
                  <S.icon className="size-3" aria-hidden />
                  {statusLabel(inv.status)}
                </span>
                {inv.status === "failed" && <Btn onClick={() => onPay(inv)}>{labels.payNow}</Btn>}
              </span>
              <button
                type="button"
                aria-label={`Download invoice from ${inv.date}`}
                onClick={() => onDownload(inv)}
                className="flex h-8 w-[42px] cursor-pointer items-center justify-center rounded-[13px] text-secondary transition-colors outline-none hover:bg-surface-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent/50 @max-[700px]:order-5"
              >
                <Download className="size-4" aria-hidden />
              </button>
            </div>
          );
        })}
      </div>
      {announcement && (
        <p className="sr-only" role="status">
          {announcement}
        </p>
      )}
    </section>
  );
}
