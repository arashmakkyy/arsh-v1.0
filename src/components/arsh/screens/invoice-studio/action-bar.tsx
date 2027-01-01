import { Bell, Check, ChevronLeft, Paperclip, Send, Trash2, Wallet } from "lucide-react";
import { DuplicatePlusIcon } from "./marks";
import { iconButton, primaryButton } from "./classes";
import { derivedStatus } from "./derive";
import type { InvoiceModel } from "./state";
import { StatusBadge, Tip } from "./ui";

function Actions({ model, mobile = false }: { model: InvoiceModel; mobile?: boolean }) {
  const { labels } = model;
  const status = derivedStatus(model.selected);
  const primary = mobile ? `${primaryButton} h-10 rounded-[12px] px-4` : primaryButton;
  const icon = (label: string, onClick: () => void, node: React.ReactNode, circled = false) =>
    mobile ? (
      <button type="button" aria-label={label} onClick={onClick} className={`${iconButton} ${circled ? "rounded-full border border-border" : ""}`}>{node}</button>
    ) : (
      <Tip label={label}>
        <button type="button" aria-label={label} onClick={onClick} className={`${iconButton} ${circled ? "rounded-full border border-border" : ""}`}>{node}</button>
      </Tip>
    );
  return (
    <span className="ms-auto flex items-center gap-2">
      {icon(labels.copyPaymentLink, () => void model.copyLink(), <Paperclip className="size-4" strokeWidth={1.6} aria-hidden />)}
      {icon(labels.duplicateInvoice, model.duplicate, <DuplicatePlusIcon size={16} />)}
      {status === "draft"
        ? icon(labels.deleteDraft, model.deleteDraft, <Trash2 className="size-4" strokeWidth={1.6} aria-hidden />)
        : status !== "paid"
          ? icon(labels.sendReminder, model.sendReminder, <Bell className="size-4" strokeWidth={1.6} aria-hidden />, true)
          : null}
      {status === "draft" ? (
        <button type="button" onClick={() => model.setSendOpen(true)} className={primary}>
          <Send className="size-4 rtl:-scale-x-100" strokeWidth={1.6} aria-hidden />
          {mobile ? "Send" : labels.sendInvoice}
        </button>
      ) : status !== "paid" ? (
        <button type="button" onClick={model.recordPayment} className={primary}>
          <Wallet className="size-4" strokeWidth={1.6} aria-hidden />
          {labels.recordPayment}
        </button>
      ) : null}
    </span>
  );
}

export function MobileActionBar({ model }: { model: InvoiceModel }) {
  const { labels } = model;
  const invoice = model.selected;
  return (
    <div className="flex shrink-0 flex-wrap items-center gap-2 px-4 pb-[5px] min-[900px]:hidden">
      <button
        type="button"
        aria-label={labels.backToInvoices}
        onClick={() => model.openList(model.filter, model.clientFilter)}
        className={`${iconButton} w-5`}
      >
        <ChevronLeft className="size-5 rtl:-scale-x-100" strokeWidth={1.6} aria-hidden />
      </button>
      <span className="whitespace-nowrap text-sm font-medium text-foreground"><bdi dir="ltr">{invoice.number}</bdi></span>
      <StatusBadge status={derivedStatus(invoice)} labels={labels} />
      <span className="flex basis-full justify-end"><Actions model={model} mobile /></span>
    </div>
  );
}

export function InvoiceFooter({ model }: { model: InvoiceModel }) {
  const { labels } = model;
  const invoice = model.selected;
  const status = derivedStatus(invoice);
  return (
    <footer className="flex h-16 shrink-0 items-center gap-3 border-t border-border-subtle bg-surface px-4 min-[600px]:px-8 max-[899px]:hidden">
      <span className="text-sm font-medium leading-[14px] text-foreground"><bdi dir="ltr">{invoice.number}</bdi></span>
      <StatusBadge status={status} labels={labels} />
      {status === "draft" ? (
        <span className="inline-flex items-center gap-1 text-xs text-muted" aria-live="polite">
          {model.saveState === "saved" ? <Check className="size-3.5" strokeWidth={1.6} aria-hidden /> : null}
          {model.saveState === "error" ? "Could not save" : model.saveState === "saving" ? labels.saving : labels.saved}
        </span>
      ) : null}
      <Actions model={model} />
    </footer>
  );
}
