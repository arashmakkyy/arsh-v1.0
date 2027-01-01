import * as Select from "@radix-ui/react-select";
import { BellRing, Check, ChevronDown, Landmark, X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { AppleLogo, GoogleLogo, StripeLogo } from "./brand-icons";
import { fieldLabel, focusRing, iconButton, scrollArea } from "./classes";
import { derivedStatus, dueDay, totals } from "./derive";
import { formatDay, money } from "./format";
import { AvatarOrb, ClientMarkIcon } from "./marks";
import { motionTokens, pickTransition } from "./motion";
import type { InvoiceModel } from "./state";
import type { PaymentMethod } from "./types";
import { Segmented, StudioSwitch } from "./ui";

const MONO = "[filter:grayscale(1)_brightness(0.45)_contrast(1.5)] dark:[filter:grayscale(1)_brightness(1.7)]";
const GOOGLE_MONO = "[filter:grayscale(1)_brightness(1.55)_contrast(0.6)] dark:[filter:grayscale(1)_brightness(1.9)_contrast(0.7)]";

const METHODS: { id: PaymentMethod; title: string; hint: string }[] = [
  { id: "card", title: "Card through Stripe", hint: "2.9% + 30\u00a2 per payment" },
  { id: "applePay", title: "Apple Pay", hint: "Through Stripe, no extra fee" },
  { id: "googlePay", title: "Google Pay", hint: "Through Stripe, no extra fee" },
  { id: "bank", title: "Bank transfer", hint: "ACH, no fee" },
];

function MethodIcon({ method }: { method: PaymentMethod }) {
  if (method === "card") return <StripeLogo size={18} className={MONO} />;
  if (method === "applePay") return <AppleLogo size={18} className="text-foreground" />;
  if (method === "googlePay") return <GoogleLogo size={18} className={GOOGLE_MONO} />;
  return <Landmark className="size-[18px] text-foreground" strokeWidth={1.6} aria-hidden />;
}

export function DetailsPanel({ model }: { model: InvoiceModel }) {
  const { labels } = model;
  const invoice = model.selected;
  const client = model.clientById(invoice.clientId);
  const status = derivedStatus(invoice);
  const editable = invoice.status === "draft";
  const reduced = useReducedMotion();
  const subtitle = status === "draft"
    ? "Draft, not sent yet"
    : status === "paid" && invoice.paidDay
      ? `Paid ${formatDay(invoice.paidDay)}`
      : `Sent ${formatDay(invoice.issued)}`;
  const taxText = invoice.taxRate === 0
    ? labels.noSalesTax
    : `${parseFloat((invoice.taxRate * 100).toFixed(3))}% on ${money(totals(invoice).subtotal)}`;

  const toggleMethod = (method: PaymentMethod, checked: boolean) => {
    const methods = checked
      ? [...invoice.methods, method]
      : invoice.methods.filter((item) => item !== method);
    model.editDraft({ methods });
  };

  return (
    <motion.aside
      key={invoice.id}
      initial={reduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={pickTransition(reduced, motionTokens.spring.smooth)}
      aria-label={`${invoice.number} details`}
      className={`w-[312px] shrink-0 flex-col bg-surface px-[18px] pb-8 pt-[18px] dark:bg-surface-raised ${scrollArea} flex`}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-sm font-medium leading-[18px] text-foreground"><bdi dir="ltr">{invoice.number}</bdi></h2>
          <p className="mt-0.5 text-xs leading-[17px] text-muted">{subtitle}</p>
        </div>
        <button
          type="button"
          aria-label={labels.hideDetails}
          onClick={() => model.setDetailsOpen(false)}
          className={`${iconButton} -me-1.5 -mt-1 min-[1080px]:hidden`}
        >
          <X className="size-4" strokeWidth={1.6} aria-hidden />
        </button>
      </div>

      <div className="mt-6">
        <p className={fieldLabel}>{labels.client}</p>
        {editable ? (
          <Select.Root value={invoice.clientId} onValueChange={(clientId) => model.editDraft({ clientId })}>
            <Select.Trigger
              aria-label={labels.client}
              className={`mt-2 flex h-9 w-full items-center gap-2 rounded-[10px] border border-border bg-surface px-3 text-sm text-foreground shadow-resting ${focusRing}`}
            >
              <ClientMarkIcon mark={client.mark} size={16} />
              <Select.Value />
              <Select.Icon className="ms-auto">
                <ChevronDown className="size-4 text-muted" strokeWidth={1.6} aria-hidden />
              </Select.Icon>
            </Select.Trigger>
            <Select.Portal>
              <Select.Content
                position="popper"
                sideOffset={6}
                className="z-[70] w-[276px] overflow-hidden rounded-[14px] border border-border-subtle bg-surface-raised p-1.5 shadow-floating"
              >
                <Select.Viewport>
                  {model.clients.map((item) => (
                    <Select.Item
                      key={item.id}
                      value={item.id}
                      className="flex h-8 cursor-pointer items-center gap-2 rounded-[10px] px-2.5 text-sm text-foreground outline-none data-[highlighted]:bg-surface-muted"
                    >
                      <ClientMarkIcon mark={item.mark} size={16} />
                      <Select.ItemText>{item.name}</Select.ItemText>
                      <Select.ItemIndicator className="ms-auto">
                        <Check className="size-4 text-accent-strong dark:text-accent" strokeWidth={1.6} aria-hidden />
                      </Select.ItemIndicator>
                    </Select.Item>
                  ))}
                </Select.Viewport>
              </Select.Content>
            </Select.Portal>
          </Select.Root>
        ) : (
          <p className="mt-2 flex items-center gap-2 text-sm text-foreground">
            <ClientMarkIcon mark={client.mark} size={16} />
            <bdi dir="ltr">{client.name}</bdi>
          </p>
        )}
        <p className="mt-2 truncate text-xs text-muted">
          <bdi dir="ltr">{client.contact}, {client.email}</bdi>
        </p>
      </div>

      {status === "paid" && invoice.paidDay ? (
        <div className="mt-6">
          <p className={fieldLabel}>Payment</p>
          <p className="mt-2 text-sm font-medium tabular-nums text-foreground">
            <bdi dir="ltr">{money(totals(invoice).total)}</bdi>
          </p>
          <p className="mt-0.5 text-xs text-muted">
            Received <bdi dir="ltr">{formatDay(invoice.paidDay)}</bdi> by {invoice.paidMethod}
          </p>
        </div>
      ) : null}

      <div className="mt-6">
        <p className={fieldLabel}>{labels.paymentTerms}</p>
        {editable ? (
          <>
            <div className="mt-2">
              <Segmented
                label={labels.paymentTerms}
                value={invoice.termsDays}
                onChange={(termsDays) => model.editDraft({ termsDays })}
                options={[
                  { value: 0, label: labels.onReceipt },
                  { value: 15, label: "Net 15" },
                  { value: 30, label: "Net 30" },
                  { value: 45, label: "Net 45" },
                ]}
              />
            </div>
            <p className="mt-2.5 text-xs text-secondary">
              {labels.due} <bdi dir="ltr">{formatDay(dueDay(invoice))}</bdi>
            </p>
          </>
        ) : (
          <p className="mt-2 text-sm text-foreground">
            {invoice.termsDays === 0 ? labels.onReceipt : `Net ${invoice.termsDays}`}, due{" "}
            <bdi dir="ltr">{formatDay(dueDay(invoice))}</bdi>
          </p>
        )}
      </div>

      <div className="mt-6">
        <p className={fieldLabel}>{labels.salesTax}</p>
        {editable ? (
          <div className="mt-2">
            <Segmented
              label={labels.salesTax}
              value={invoice.taxRate}
              onChange={(taxRate) => model.editDraft({ taxRate })}
              options={[
                { value: 0, label: labels.none },
                { value: 0.06, label: "6%" },
                { value: 0.08875, label: "8.875%" },
              ]}
            />
          </div>
        ) : (
          <p className="mt-2 text-sm text-foreground">{taxText}</p>
        )}
      </div>

      <div className="mt-6">
        <p className={fieldLabel}>{labels.acceptPayments}</p>
        <div className="mt-2 overflow-hidden rounded-[16px] border border-border-subtle">
          {METHODS.filter((method) => editable || invoice.methods.includes(method.id)).map((method, index) => (
            <div
              key={method.id}
              className={`flex items-center gap-2.5 px-3 py-3 ${index > 0 ? "border-t border-border-subtle" : ""}`}
            >
              <span className="flex w-5 shrink-0 justify-center"><MethodIcon method={method.id} /></span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm leading-[18px] text-foreground">{method.title}</span>
                <span className="block truncate text-xs leading-4 text-muted">{method.hint}</span>
              </span>
              {editable ? (
                <StudioSwitch
                  label={method.title}
                  checked={invoice.methods.includes(method.id)}
                  onCheckedChange={(checked) => toggleMethod(method.id, checked)}
                />
              ) : null}
            </div>
          ))}
        </div>
      </div>

      {status !== "paid" ? (
        <div className="mt-3 flex items-center gap-2.5 rounded-[16px] border border-border-subtle px-2.5 py-3">
          <span className="flex w-5 shrink-0 justify-center"><BellRing className="size-[18px] shrink-0 text-foreground" strokeWidth={1.6} aria-hidden /></span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm leading-[18px] text-foreground">{labels.automaticReminders}</span>
            <span className="block truncate text-xs leading-4 tracking-[-0.010em] text-muted">{labels.remindersHint}</span>
          </span>
          <StudioSwitch
            label={labels.automaticReminders}
            checked={invoice.reminders}
            onCheckedChange={(reminders) => (editable ? model.editDraft({ reminders }) : model.patch(invoice.id, { reminders }))}
          />
        </div>
      ) : null}

      <div className="mt-6">
        <p className={fieldLabel}>{labels.activity}</p>
        <ol className="mt-3 flex flex-col gap-4">
          {invoice.activity.map((entry) => (
            <li key={entry.id} className="flex gap-2.5">
              <AvatarOrb size={20} pale />
              <span className="min-w-0">
                <span className="block text-sm leading-[18px] text-foreground"><bdi dir="auto">{entry.text}</bdi></span>
                <span className="block text-xs leading-4 text-muted">{entry.when}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </motion.aside>
  );
}
