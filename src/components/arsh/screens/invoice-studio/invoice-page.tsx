import { Landmark } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { AppleLogo, GoogleLogo, StripeLogo } from "./brand-icons";
import { focusRing, microLabel, scrollArea } from "./classes";
import { derivedStatus, dueDay, totals } from "./derive";
import { formatDay, money } from "./format";
import { InvoiceLines } from "./lines";
import { StudioMark } from "./marks";
import { motionTokens, pickTransition } from "./motion";
import type { InvoiceModel } from "./state";
import type { PaymentMethod } from "./types";
import { RollingAmount } from "./ui";

const MONO = "[filter:grayscale(1)_brightness(0.45)_contrast(1.5)] dark:[filter:grayscale(1)_brightness(1.7)]";
const GOOGLE_MONO = "[filter:grayscale(1)_brightness(1.55)_contrast(0.6)] dark:[filter:grayscale(1)_brightness(1.9)_contrast(0.7)]";

function MethodChip({ method }: { method: PaymentMethod }) {
  if (method === "card") {
    return (
      <span className="inline-flex h-[22px] items-center gap-1.5 rounded-full border border-border-subtle px-2 text-xs text-foreground">
        <StripeLogo size={13} className={MONO} /> Card
      </span>
    );
  }
  if (method === "applePay") {
    return (
      <span className="inline-flex h-[22px] items-center gap-1.5 rounded-full border border-border-subtle px-2 text-xs text-foreground">
        <AppleLogo size={13} className="text-foreground" /> Apple Pay
      </span>
    );
  }
  if (method === "googlePay") {
    return (
      <span className="inline-flex h-[22px] items-center gap-1.5 rounded-full border border-border-subtle px-2 text-xs text-foreground">
        <GoogleLogo size={13} className={GOOGLE_MONO} /> Google Pay
      </span>
    );
  }
  return null;
}

export function InvoicePage({ model }: { model: InvoiceModel }) {
  const { labels, studio } = model;
  const invoice = model.selected;
  const client = model.clientById(invoice.clientId);
  const status = derivedStatus(invoice);
  const sums = totals(invoice);
  const editable = invoice.status === "draft";
  const reduced = useReducedMotion();
  const online = invoice.methods.filter((method) => method !== "bank");
  const taxLabel = invoice.taxRate === 0
    ? labels.noSalesTax
    : `Sales tax ${parseFloat((invoice.taxRate * 100).toFixed(3))}%`;

  return (
    <div className={`flex-1 bg-surface-muted/70 px-3 py-3 max-[359px]:pt-[32px] min-[360px]:max-[680px]:pt-[28px] min-[600px]:px-8 min-[600px]:py-5 dark:bg-surface ${scrollArea}`}>
      <motion.article
        key={invoice.id}
        initial={reduced ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={pickTransition(reduced, motionTokens.spring.smooth)}
        aria-label={`${invoice.number}, ${client.name}`}
        className="mx-auto w-full max-w-[800px] rounded-[24px] border border-border-subtle bg-surface px-8 pb-6 pt-7 max-[680px]:pt-[35px] min-[600px]:px-9 dark:bg-surface-raised"
      >
        <div className="flex items-center gap-3">
          <StudioMark size={30} />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium leading-[18px] text-foreground">
              <bdi dir="ltr">{studio.name}</bdi>
            </p>
            <p className="truncate text-xs leading-[17px] text-muted max-[680px]:hidden">
              <bdi dir="ltr">{studio.address}</bdi>
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-x-8 gap-y-5 pb-4 max-[680px]:gap-x-2 max-[680px]:gap-y-4 max-[680px]:pb-5">
          <div className="min-w-[160px] flex-1 max-[680px]:w-[44%] max-[680px]:min-w-0 max-[680px]:flex-none">
            <p className={microLabel}>{labels.billedTo}</p>
            <p className="mt-1 text-sm font-medium leading-[19px] text-foreground max-[680px]:mt-2"><bdi dir="ltr">{client.name}</bdi></p>
            <p className="text-sm leading-[19px] text-foreground"><bdi dir="ltr">{client.contact}</bdi></p>
            <p className="text-sm leading-[19px] text-secondary"><bdi dir="ltr">{client.address[0]}</bdi></p>
            <p className="text-sm leading-[19px] text-secondary"><bdi dir="ltr">{client.address[1]}</bdi></p>
          </div>
          <div className="flex gap-8 max-[680px]:contents">
            <div>
              <p className={microLabel}>{labels.issued}</p>
              <p className="mt-1 text-sm font-medium leading-[19px] text-foreground max-[680px]:mt-2"><bdi dir="ltr">{formatDay(invoice.issued)}</bdi></p>
              <p className={`${microLabel} mt-2`}>{labels.due}</p>
              <p className="mt-0.5 text-sm font-medium leading-[19px] text-foreground"><bdi dir="ltr">{formatDay(dueDay(invoice))}</bdi></p>
              <p className="text-sm leading-[19px] text-muted">
                {invoice.termsDays === 0 ? labels.onReceipt : `Net ${invoice.termsDays}`}
              </p>
            </div>
            <div className="text-end max-[680px]:order-3 max-[680px]:w-full max-[680px]:border-y max-[680px]:border-border-subtle max-[680px]:pb-[13px] max-[359px]:pt-[14px] min-[360px]:max-[680px]:pt-[20px] max-[680px]:text-start">
              <p className={microLabel}>{status === "paid" ? labels.amountPaid : labels.amountDue}</p>
              <p className="mt-1 text-[32px] font-medium leading-[36px] tracking-[-0.02em] text-foreground">
                <RollingAmount text={money(sums.total)} />
              </p>
              {status === "paid" && invoice.paidDay ? (
                <p className="mt-1 text-xs text-muted">
                  Paid <bdi dir="ltr">{formatDay(invoice.paidDay)}</bdi> by {invoice.paidMethod}
                </p>
              ) : null}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 border-y border-border-subtle py-2 text-xs text-muted max-[680px]:hidden" aria-hidden>
          <span className="min-w-0 flex-1 ps-2">{labels.description}</span>
          <span className="w-[60px] shrink-0 pe-2 text-end">{labels.quantity}</span>
          <span className="w-[104px] shrink-0 pe-2 text-end">{labels.rate}</span>
          <span className="w-[112px] shrink-0 pe-2 text-end">{labels.amount}</span>
        </div>
        <InvoiceLines model={model} />

        <div className="mt-5 flex flex-wrap gap-x-8 gap-y-4">
          <div className="min-w-[240px] flex-1">
            <p className={microLabel}>{labels.notes}</p>
            {editable ? (
              <textarea
                aria-label="Notes to the client"
                value={invoice.notes}
                rows={3}
                onChange={(event) => model.editDraft({ notes: event.target.value })}
                className={`-ms-2 mt-1 h-16 w-[calc(100%+8px)] resize-none rounded-[14px] border border-transparent bg-transparent px-2 py-1.5 text-sm leading-[19.5px] text-secondary outline-none transition-colors hover:border-border focus:border-accent`}
              />
            ) : (
              <p className="mt-1.5 max-w-[430px] text-sm leading-[19.5px] text-secondary">
                <bdi dir="auto">{invoice.notes}</bdi>
              </p>
            )}
          </div>
          <dl className="w-[260px] shrink-0 text-sm max-[680px]:w-full">
            <div className="flex items-baseline justify-between py-[3px]">
              <dt className="font-medium text-secondary">{labels.subtotal}</dt>
              <dd className="tabular-nums text-foreground"><RollingAmount text={money(sums.subtotal)} /></dd>
            </div>
            <div className="flex items-baseline justify-between py-[3px]">
              <dt className="font-medium text-secondary">{taxLabel}</dt>
              <dd className="tabular-nums text-foreground"><RollingAmount text={money(sums.tax)} /></dd>
            </div>
            <div className="mt-2 flex items-baseline justify-between border-t border-border-subtle pt-3">
              <dt className="font-medium text-foreground">{labels.total}</dt>
              <dd className="font-medium tabular-nums text-foreground"><RollingAmount text={money(sums.total)} /></dd>
            </div>
          </dl>
        </div>

        <div className="mt-5 border-t border-border-subtle pt-4 text-xs">
          {online.length > 0 ? (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <span className="text-secondary">{labels.payOnline}</span>
              {online.map((method) => <MethodChip key={method} method={method} />)}
              <a
                href={`https://${studio.payHost}/${invoice.id}`}
                onClick={(event) => event.preventDefault()}
                className={`ms-auto text-accent-strong hover:underline dark:text-accent ${focusRing} rounded-[6px]`}
              >
                <bdi dir="ltr">{studio.payHost}/{invoice.id}</bdi>
              </a>
            </div>
          ) : null}
          {invoice.methods.includes("bank") ? (
            <p className={`${online.length > 0 ? "mt-2.5" : ""} flex flex-wrap items-center gap-x-3 gap-y-1`}>
              <span className="inline-flex items-center gap-1.5 text-secondary">
                <Landmark className="hidden size-3.5" strokeWidth={1.6} aria-hidden />
                {labels.bankTransfer}
              </span>
              <span className="text-muted"><bdi dir="ltr">{studio.bankLine}</bdi></span>
            </p>
          ) : null}
        </div>
      </motion.article>
    </div>
  );
}
