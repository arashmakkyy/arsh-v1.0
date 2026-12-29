import { useEffect, useState } from "react";
import { INITIAL_INVOICES, money, planById, quoteFor } from "./data";
import { cn } from "./cn";
import { Bidi } from "./parts";
import { PlanPanel } from "./plan-panel";
import { PaymentPanel } from "./payment-panel";
import { InvoicesSection, UsageSection } from "./sections";
import {
  DEFAULT_LABELS,
  type BillingInvoice,
  type BillingOverviewProps,
  type BillingPeriod,
  type PlanId,
} from "./types";

export type {
  BillingInvoice,
  BillingOverviewLabels,
  BillingOverviewProps,
  BillingPeriod,
  BillingPlan,
  InvoiceStatus,
  PlanId,
} from "./types";

export function BillingOverview({
  labels: labelOverrides,
  className,
  onPlanChange,
  onCardSave,
  onPayInvoice,
  onDownloadInvoice,
}: BillingOverviewProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const [planId, setPlanId] = useState<PlanId>("growth");
  const [period, setPeriod] = useState<BillingPeriod>("monthly");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [draftPeriod, setDraftPeriod] = useState<BillingPeriod>("monthly");
  const [selected, setSelected] = useState<PlanId>("scale");
  const [planNotice, setPlanNotice] = useState<string | null>(null);
  const [last4, setLast4] = useState("7719");
  const [expiry, setExpiry] = useState("04/28");
  const [editingCard, setEditingCard] = useState(false);
  const [cardNotice, setCardNotice] = useState<string | null>(null);
  const [invoices, setInvoices] = useState<BillingInvoice[]>(INITIAL_INVOICES);
  const [announcement, setAnnouncement] = useState<string | null>(null);
  const current = planById(planId);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (pickerOpen) setPickerOpen(false);
      if (editingCard) setEditingCard(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pickerOpen, editingCard]);

  const confirmPlan = () => {
    const sel = planById(selected);
    const quote = quoteFor(current, period, sel, draftPeriod);
    if (quote.isCurrent) return;
    const verb = sel.id === planId ? "Switched to yearly billing" : `Upgraded to ${sel.name}`;
    setPlanNotice(`${verb}. ${money(quote.due, true)} charged to card ending ${last4}.`);
    setAnnouncement(`${verb}. ${money(quote.due, true)} charged to card ending ${last4}.`);
    setInvoices((prev) => [
      {
        id: `inv-${sel.id}-${Date.now()}`,
        date: "Sep 22, 2026",
        title: `${sel.name} plan`,
        detail: draftPeriod === "yearly" ? "Yearly, Sep 22, 2026 – Sep 22, 2027" : "Prorated, Sep 22 – Oct 13",
        amount: Math.round(quote.due * 100) / 100,
        status: "paid",
      },
      ...prev,
    ]);
    setPlanId(sel.id);
    setPeriod(draftPeriod);
    setPickerOpen(false);
    onPlanChange?.(sel, draftPeriod, quote.due);
  };

  const payInvoice = (inv: BillingInvoice) => {
    setInvoices((prev) =>
      prev.map((x) =>
        x.id === inv.id ? { ...x, status: "paid" as const, detail: `Paid Sep 22 with card ending ${last4}` } : x,
      ),
    );
    setAnnouncement(`${money(inv.amount, true)} invoice from ${inv.date} paid with card ending ${last4}.`);
    onPayInvoice?.(inv);
  };

  return (
    <div className={cn("@container w-full bg-surface font-sans text-foreground antialiased", className)}>
      <div className="mx-auto w-full max-w-[1024px] pt-4">
        <header className="flex items-center justify-between gap-4 px-5 pb-3.5 @max-[780px]:px-4">
          <h1 className="text-[15px] leading-[1.1] font-medium tracking-[-0.005em]">{labels.title}</h1>
          <span className="text-xs text-muted">
            <Bidi>{labels.workspace}</Bidi>
          </span>
        </header>

        <div className="grid grid-cols-[minmax(0,597fr)_minmax(0,427fr)] border-t border-border @max-[780px]:grid-cols-1">
          <PlanPanel
            labels={labels}
            current={current}
            period={period}
            pickerOpen={pickerOpen}
            draftPeriod={draftPeriod}
            selected={selected}
            notice={planNotice}
            onOpen={() => {
              setDraftPeriod(period);
              setSelected(planId === "scale" ? "growth" : "scale");
              setPickerOpen(true);
            }}
            onClose={() => setPickerOpen(false)}
            onDraftPeriod={setDraftPeriod}
            onSelect={setSelected}
            onConfirm={confirmPlan}
          />
          <PaymentPanel
            labels={labels}
            last4={last4}
            expiry={expiry}
            editing={editingCard}
            notice={cardNotice}
            onEdit={() => setEditingCard(true)}
            onCancel={() => setEditingCard(false)}
            onSave={(next4, nextExp) => {
              setLast4(next4);
              setExpiry(nextExp);
              setEditingCard(false);
              setCardNotice(`Card ending ${next4} saved. Renewals and retries now use it.`);
              setAnnouncement(`Card ending ${next4} saved.`);
              onCardSave?.(next4, nextExp);
            }}
          />
        </div>

        <UsageSection labels={labels} plan={current} />
        <InvoicesSection
          labels={labels}
          invoices={invoices}
          announcement={announcement}
          onPay={payInvoice}
          onDownload={(inv) => {
            setAnnouncement(`Invoice from ${inv.date} downloaded.`);
            onDownloadInvoice?.(inv);
          }}
        />
      </div>
    </div>
  );
}

export default BillingOverview;
