import { useEffect, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Check, Send, X } from "lucide-react";
import { dueDay, totals } from "./derive";
import { fieldLabel, focusRing, iconButton, outlineButton, primaryButton } from "./classes";
import { formatDay, money } from "./format";
import type { InvoiceModel } from "./state";

function Checkbox({
  checked, onChange, label,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 text-sm text-foreground">
      <button
        type="button"
        role="checkbox"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`inline-flex size-[18px] shrink-0 items-center justify-center rounded-[5px] border transition-colors ${focusRing} ${
          checked ? "border-accent bg-accent text-accent-foreground dark:text-white" : "border-border-strong bg-surface text-transparent"
        }`}
      >
        <Check className="size-3.5" strokeWidth={2} aria-hidden />
      </button>
      {label}
    </label>
  );
}

export function SendDialog({ model }: { model: InvoiceModel }) {
  const { labels, studio } = model;
  const invoice = model.selected;
  const client = model.clientById(invoice.clientId);
  const total = money(totals(invoice).total);
  const firstName = client.contact.split(" ")[0];
  const [to, setTo] = useState(client.email);
  const [message, setMessage] = useState("");
  const [attachPdf, setAttachPdf] = useState(true);
  const [copyMe, setCopyMe] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (model.sendOpen) {
      setTo(client.email);
      setMessage(
        `Hi ${firstName},\n\nHere is invoice ${invoice.number} for ${total}, due ${formatDay(dueDay(invoice))}. You can pay online from the link in this email.\n\nThanks,\nEmma`,
      );
      setAttachPdf(true);
      setCopyMe(false);
      setError(null);
    }
    // Reset only when the dialog opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [model.sendOpen]);

  const send = async () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to.trim())) {
      setError("Enter a valid email address.");
      return;
    }
    setSending(true);
    try {
      await model.props.onSend?.(invoice, { to: to.trim(), message, attachPdf, copyMe });
    } catch {
      setError("Could not send. Try again.");
      setSending(false);
      return;
    }
    setSending(false);
    model.setSendOpen(false);
    const sent = {
      ...invoice,
      status: "sent" as const,
      activity: [
        { id: `a${Date.now()}`, text: `Sent to ${to.trim()}`, when: "Today, 9:40 AM" },
        ...invoice.activity,
      ],
    };
    model.patch(invoice.id, sent);
    model.showToast(`${invoice.number} sent to ${to.trim()}`, () => model.patch(invoice.id, invoice));
  };

  const inputClass =
    "mt-1.5 h-9 w-full rounded-[10px] border border-border bg-surface px-3 text-sm text-foreground outline-none transition-colors selection:bg-accent/20 selection:text-foreground focus:border-accent";

  return (
    <Dialog.Root open={model.sendOpen} onOpenChange={model.setSendOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[60] bg-background/60" />
        <Dialog.Content
          aria-describedby={undefined}
          onKeyDown={(event) => {
            if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
              event.preventDefault();
              void send();
            }
          }}
          className="fixed inset-0 z-[61] m-auto h-fit max-h-[92dvh] w-[540px] max-w-[calc(100vw-32px)] overflow-y-auto rounded-[14px] bg-surface-raised shadow-floating outline-none min-[900px]:translate-x-[120px] min-[900px]:translate-y-[32px] min-[900px]:rtl:-translate-x-[120px]"
        >
          <div className="flex items-center justify-between px-[21px] pb-1 pt-[14px]">
            <Dialog.Title className="text-sm font-medium leading-[18px] text-foreground">
              Send {invoice.number}
            </Dialog.Title>
            <Dialog.Close aria-label="Close" className={`${iconButton} -me-2 translate-y-[6px]`}>
              <X className="size-4" strokeWidth={1.6} aria-hidden />
            </Dialog.Close>
          </div>
          <div className="px-[21px] pb-[12px]">
            <label className={`${fieldLabel} mt-2 block`} htmlFor="invoice-send-to">To</label>
            <input
              id="invoice-send-to"
              type="email"
              value={to}
              autoFocus
              onFocus={(event) => event.target.select()}
              onChange={(event) => { setTo(event.target.value); setError(null); }}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "invoice-send-error" : undefined}
              className={inputClass}
            />
            {error ? (
              <p id="invoice-send-error" role="alert" className="mt-1.5 text-xs text-danger">{error}</p>
            ) : null}
            <p className={`${fieldLabel} mt-4`}>Subject</p>
            <p className="mt-1.5 text-sm text-foreground">
              Invoice {invoice.number} from {studio.name}, {total}
            </p>
            <label className={`${fieldLabel} mt-4 block`} htmlFor="invoice-send-message">Message</label>
            <textarea
              id="invoice-send-message"
              value={message}
              rows={7}
              onChange={(event) => setMessage(event.target.value)}
              className="mt-1.5 h-[154px] w-full resize-none rounded-[10px] border border-border bg-surface px-3 py-2 text-sm leading-[20px] text-foreground outline-none transition-colors selection:bg-accent/20 selection:text-foreground focus:border-accent"
            />
            <div className="mt-4 flex flex-wrap gap-x-8 gap-y-3">
              <Checkbox checked={attachPdf} onChange={setAttachPdf} label="Attach a PDF copy" />
              <Checkbox checked={copyMe} onChange={setCopyMe} label="Send me a copy" />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 border-t border-border-subtle px-[21px] py-3.5">
            <p className="me-auto text-xs text-muted">
              {model.props.onSend ? "" : "Sending is simulated in this preview."}
            </p>
            <Dialog.Close className={outlineButton}>{labels.cancel}</Dialog.Close>
            <button type="button" disabled={sending} onClick={() => void send()} className={`${primaryButton} disabled:opacity-60`}>
              <Send className="size-4 rtl:-scale-x-100" strokeWidth={1.6} aria-hidden />
              {labels.sendInvoice}
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
