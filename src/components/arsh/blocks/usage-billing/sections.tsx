import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { cn } from "./cn";
import { fill, money } from "./data";
import { CheckGlyph } from "./glyphs";
import { motionTokens, pickTransition } from "./motion";
import { ACCENT_BG, ACCENT_BORDER, GHOST_BUTTON, HEAD, MUTED, PANEL } from "./styles";
import type { Invoice, SpendAlert, UsageBillingLabels } from "./types";

function Toggle({
  checked,
  label,
  onChange,
}: {
  checked: boolean;
  label: string;
  onChange: (next: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative h-[22px] w-[38px] shrink-0 cursor-pointer rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
        checked ? cn(ACCENT_BG, "border", ACCENT_BORDER) : "bg-surface-muted",
      )}
    >
      <span
        className={cn(
          "absolute top-[2px] size-4 rounded-full bg-white shadow-[0_1px_3px_oklch(0%_0_0/0.18)] transition-[inset-inline-start] duration-200",
          checked ? "start-[19px]" : "start-[3px]",
        )}
      />
    </button>
  );
}

export function AlertsPanel({
  alerts,
  currency,
  labels,
  onChange,
}: {
  alerts: SpendAlert[];
  currency: string;
  labels: UsageBillingLabels;
  onChange: (alerts: SpendAlert[]) => void;
}) {
  const reduced = useReducedMotion();
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const symbol = money(currency, 0, 0).replace(/[\d.,\s]/g, "");

  const commit = (alert: SpendAlert) => {
    const raw = drafts[alert.id];
    if (raw === undefined) return;
    const amount = Number(raw.replace(/[^0-9.]/g, ""));
    setDrafts((d) => ({ ...d, [alert.id]: undefined as unknown as string }));
    if (!Number.isFinite(amount) || amount <= 0) return;
    onChange(
      alerts
        .map((a) => (a.id === alert.id ? { ...a, amount } : a))
        .sort((a, b) => a.amount - b.amount),
    );
  };

  return (
    <section aria-label={labels.alerts} className={cn(PANEL, "p-5 @max-[699px]:p-4")}>
      <div className="flex h-5 items-start justify-between gap-3">
        <h3 className={cn(HEAD, "font-medium")}>{labels.alerts}</h3>
        <button
          type="button"
          className={cn(GHOST_BUTTON, "-my-1.5 h-8")}
          onClick={() =>
            onChange([
              ...alerts,
              { id: `alert-${Date.now()}`, amount: 2000, email: true, slack: false },
            ])
          }
        >
          {labels.addAlert}
        </button>
      </div>
      <ul className="mt-4 grid gap-2">
        {alerts.map((alert) => (
          <motion.li
            key={alert.id}
            layout={!reduced}
            transition={pickTransition(reduced, motionTokens.spring.smooth)}
            className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-[14px] border border-border-subtle px-3.5 py-2.5"
          >
            <label className="flex items-center gap-1.5 text-[13px] font-medium">
              <span className={MUTED}>{symbol}</span>
              <input
                aria-label={labels.alertAmount}
                inputMode="decimal"
                className="w-[76px] rounded-[9px] border border-border bg-surface px-2 py-1 text-[13px] leading-[18.85px] outline-none focus:border-accent"
                value={drafts[alert.id] ?? String(alert.amount)}
                onChange={(e) => {
                  const value = e.target.value;
                  setDrafts((d) => ({ ...d, [alert.id]: value }));
                  const amount = Number(value.replace(/[^0-9.]/g, ""));
                  if (Number.isFinite(amount) && amount > 0) {
                    onChange(alerts.map((a) => (a.id === alert.id ? { ...a, amount } : a)));
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") (e.target as HTMLInputElement).blur();
                }}
                onBlur={() => commit(alert)}
              />
            </label>
            <span className="flex items-center gap-2 text-[13px] text-secondary">
              {labels.email}
              <Toggle
                checked={alert.email}
                label={`${labels.email} ${money(currency, alert.amount, 0)}`}
                onChange={(email) =>
                  onChange(alerts.map((a) => (a.id === alert.id ? { ...a, email } : a)))
                }
              />
            </span>
            <span className="flex items-center gap-2 text-[13px] text-secondary">
              {labels.slack}
              <Toggle
                checked={alert.slack}
                label={`${labels.slack} ${money(currency, alert.amount, 0)}`}
                onChange={(slack) =>
                  onChange(alerts.map((a) => (a.id === alert.id ? { ...a, slack } : a)))
                }
              />
            </span>
            <button
              type="button"
              aria-label={labels.removeAlert}
              className={cn(GHOST_BUTTON, "ms-auto size-8 px-0")}
              onClick={() => onChange(alerts.filter((a) => a.id !== alert.id))}
            >
              <svg viewBox="0 0 24 24" width={15} height={15} fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" aria-hidden>
                <path d="M6 6L18 18M18 6L6 18" />
              </svg>
            </button>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}

const STATUS_DOT: Record<Invoice["status"], string> = {
  paid: "bg-success",
  open: "bg-warning",
  void: "bg-surface-muted",
};

export function InvoicesPanel({
  invoices,
  currency,
  labels,
  onDownload,
}: {
  invoices: Invoice[];
  currency: string;
  labels: UsageBillingLabels;
  onDownload: (invoice: Invoice) => Promise<void>;
}) {
  const [state, setState] = useState<Record<string, "busy" | "done">>({});
  const download = async (invoice: Invoice) => {
    if (state[invoice.id] === "busy") return;
    setState((s) => ({ ...s, [invoice.id]: "busy" }));
    try {
      await onDownload(invoice);
      setState((s) => ({ ...s, [invoice.id]: "done" }));
    } catch {
      setState((s) => {
        const next = { ...s };
        delete next[invoice.id];
        return next;
      });
    }
  };
  return (
    <section aria-label={labels.invoices} className={cn(PANEL, "p-5 @max-[699px]:p-4")}>
      <h3 className={cn(HEAD, "font-medium")}>{labels.invoices}</h3>
      <ul className="mt-2 grid">
        {invoices.map((invoice, i) => (
          <li
            key={invoice.id}
            className={cn(
              "flex items-center gap-3 py-2.5 text-[13px] leading-[18.85px]",
              i > 0 && "border-t border-border-subtle",
            )}
          >
            <span className="font-medium">
              <bdi dir="ltr">{invoice.number}</bdi>
            </span>
            <span className={cn("hidden @min-[520px]:block", MUTED)}>
              <bdi dir="ltr">{invoice.period}</bdi>
            </span>
            <span className={cn("hidden @min-[520px]:block", MUTED)}>
              <bdi dir="ltr">{invoice.issued}</bdi>
            </span>
            <span className="ms-auto flex items-center gap-1.5 text-secondary">
              <span className={cn("size-[7px] rounded-full", STATUS_DOT[invoice.status])} aria-hidden />
              {labels[invoice.status]}
            </span>
            <span className="w-[92px] text-end font-medium">
              <bdi dir="ltr">{money(currency, invoice.amount)}</bdi>
            </span>
            <button
              type="button"
              aria-label={fill(labels.download, { number: invoice.number })}
              className={cn(GHOST_BUTTON, "size-8 px-0")}
              onClick={() => download(invoice)}
            >
              {state[invoice.id] === "busy" ? (
                <span className="size-3.5 animate-spin rounded-full border-[1.5px] border-border border-t-foreground" aria-hidden />
              ) : state[invoice.id] === "done" ? (
                <CheckGlyph className="text-success" />
              ) : (
                <svg viewBox="0 0 24 24" width={15} height={15} fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M12 4V15" />
                  <path d="M6.5 10.5L12 16L17.5 10.5" />
                  <path d="M4.5 20H19.5" />
                </svg>
              )}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
