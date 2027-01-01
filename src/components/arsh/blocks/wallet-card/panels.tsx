import { useEffect, useRef, useState, type FormEvent } from "react";
import { motion } from "motion/react";
import { cn } from "./cn";
import {
  formatSigned,
  type EntryKind,
  type WalletAction,
  type WalletCardLabels,
  type WalletEntry,
} from "./data";
import {
  ArrowUpRightGlyph,
  ChevronRightGlyph,
  CloseGlyph,
  CloudGlyph,
  FileGlyph,
  LayoutGlyph,
  PlusGlyph,
  SearchGlyph,
  SwapGlyph,
  TypeGlyph,
} from "./icons";
import { motionTokens, pickTransition } from "./motion";

const headingClass =
  "font-[family-name:var(--font-display)] text-[14px] leading-[15.4px] font-medium tracking-[-0.14px] text-foreground";

function EntryIcon({ kind }: { kind: EntryKind }) {
  const tone =
    kind === "payment"
      ? "text-success"
      : kind === "allocation" || kind === "transfer"
        ? "text-[var(--wc-accent)]"
        : "text-secondary";
  const glyph =
    kind === "payment" || kind === "index" ? (
      <FileGlyph size={18} />
    ) : kind === "subscription" ? (
      <LayoutGlyph size={18} />
    ) : kind === "purchase" ? (
      <TypeGlyph size={18} />
    ) : kind === "hosting" ? (
      <CloudGlyph size={18} />
    ) : kind === "allocation" || kind === "transfer" ? (
      <SwapGlyph size={18} />
    ) : kind === "added" ? (
      <PlusGlyph size={18} />
    ) : (
      <ArrowUpRightGlyph size={18} />
    );
  return (
    <span aria-hidden="true" className={cn("flex w-7 shrink-0 justify-center", tone)}>
      {glyph}
    </span>
  );
}

interface ActivityProps {
  entries: WalletEntry[];
  expanded: boolean;
  searchOpen: boolean;
  query: string;
  onQuery: (q: string) => void;
  onToggleExpanded: () => void;
  labels: WalletCardLabels;
  reduced: boolean;
}

export function ActivityPanel({ entries, expanded, searchOpen, query, onQuery, onToggleExpanded, labels, reduced }: ActivityProps) {
  const searchRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);
  const visible = expanded || query ? entries : entries.slice(0, 3);
  return (
    <div className="px-7 pt-5 pb-3 @max-[420px]:px-5">
      <div className="flex h-8 items-center justify-between gap-3">
        <h2 className={headingClass}>{expanded ? labels.allActivity : labels.recentActivity}</h2>
        <button
          type="button"
          onClick={onToggleExpanded}
          className={cn(
            "flex h-8 items-center gap-2 rounded-[13px] px-3 text-[13px] leading-[18.85px] text-secondary outline-none hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-[var(--wc-accent)]",
            expanded && "bg-surface-muted",
          )}
        >
          {expanded ? labels.showLess : labels.viewAll}
          <ChevronRightGlyph size={16} className="text-[var(--wc-muted)]" />
        </button>
      </div>
      {searchOpen ? (
        <div className="mt-2 flex h-10 items-center gap-2 rounded-[12px] border border-border bg-surface px-3 focus-within:border-border-strong">
          <SearchGlyph size={16} className="shrink-0 text-[var(--wc-muted)]" />
          <input
            ref={searchRef}
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            placeholder={labels.searchActivity}
            aria-label={labels.searchActivity}
            className="min-w-0 flex-1 bg-transparent text-[13px] leading-[18.85px] text-foreground outline-none placeholder:text-[var(--wc-muted)]"
          />
        </div>
      ) : null}
      {visible.length === 0 ? (
        <p className="mt-1 flex h-[180px] items-center justify-center text-[13px] text-[var(--wc-muted)]">{labels.noMatches}</p>
      ) : (
        <ul className="mt-1">
          {visible.map((entry, i) => (
            <motion.li
              key={entry.id}
              initial={reduced ? false : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 60 }}
              transition={pickTransition(reduced, motionTokens.spring.smooth)}
              className={cn(
                "flex h-[60px] items-center gap-[14px] overflow-hidden",
                i < visible.length - 1 && "border-b border-[color-mix(in_oklab,var(--foreground)_4%,var(--surface))]",
              )}
            >
              <EntryIcon kind={entry.kind} />
              <span className="flex min-w-0 flex-1 flex-col gap-[2px]">
                <strong className="truncate text-[13px] leading-[18.85px] font-medium tracking-[-0.07px] text-foreground">
                  <bdi dir="auto">{entry.title}</bdi>
                </strong>
                <small className="truncate text-[12px] leading-[17.4px] text-[var(--wc-muted)]">
                  <bdi dir="auto">{entry.detail}</bdi>
                </small>
              </span>
              <span className="shrink-0 text-[13px] leading-[18.85px] font-medium tracking-[-0.07px] text-foreground tabular-nums">
                <bdi dir="ltr">{formatSigned(entry.amountCents)}</bdi>
              </span>
            </motion.li>
          ))}
        </ul>
      )}
    </div>
  );
}

interface ActionPanelProps {
  action: WalletAction;
  otherWalletName: string;
  onClose: () => void;
  onSubmit: (action: WalletAction, amountCents: number, recipient: string) => void;
  labels: WalletCardLabels;
}

export function ActionPanel({ action, otherWalletName, onClose, onSubmit, labels }: ActionPanelProps) {
  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("");
  const [error, setError] = useState(false);
  const copy = {
    send: { title: labels.sendTitle, body: labels.sendBody, submit: labels.recordPayment },
    deposit: { title: labels.depositTitle, body: labels.depositBody, submit: labels.addFunds },
    swap: { title: labels.swapTitle, body: labels.swapBody.replace("{wallet}", otherWalletName), submit: labels.moveFunds },
    buy: { title: labels.buyTitle, body: labels.buyBody, submit: labels.buyShares },
  }[action];

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const cents = Math.round(Number.parseFloat(amount.replace(/,/g, "")) * 100);
    if (!Number.isFinite(cents) || cents < 1 || cents > 100_000_000 || (action === "send" && !recipient.trim())) {
      setError(true);
      return;
    }
    onSubmit(action, cents, recipient.trim());
  };

  const inputClass =
    "h-11 w-full rounded-[12px] border border-border bg-surface px-3 text-[13px] leading-[18.85px] text-foreground outline-none placeholder:text-[var(--wc-muted)] focus:border-[var(--wc-accent)]";
  return (
    <div className="px-7 pt-5 pb-3 @max-[420px]:px-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className={headingClass}>{copy.title}</h2>
          <p className="mt-[6px] text-[13px] leading-[18.85px] text-secondary">{copy.body}</p>
        </div>
        <button
          type="button"
          aria-label={labels.closeAction}
          onClick={onClose}
          className="flex size-9 shrink-0 items-center justify-center rounded-[13px] text-secondary outline-none hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-[var(--wc-accent)]"
        >
          <CloseGlyph size={18} />
        </button>
      </div>
      <form onSubmit={submit} className="mt-4 flex flex-col gap-[14px]" noValidate>
        {action === "send" ? (
          <label className="flex flex-col gap-[6px] text-[13px] leading-[18.85px] text-foreground">
            {labels.recipient}
            <input
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              placeholder={labels.recipientPlaceholder}
              className={inputClass}
            />
          </label>
        ) : null}
        <label className="flex flex-col gap-[6px] text-[13px] leading-[18.85px] text-foreground">
          {labels.amount}
          <input
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value);
              setError(false);
            }}
            placeholder="0.00"
            inputMode="decimal"
            aria-invalid={error || undefined}
            aria-describedby={error ? "wallet-amount-error" : undefined}
            className={cn(inputClass, error && "border-danger focus:border-danger")}
          />
        </label>
        {error ? (
          <p id="wallet-amount-error" role="alert" className="text-[12px] leading-[17.4px] text-danger">
            {labels.amountError}
          </p>
        ) : null}
        <button
          type="submit"
          className="flex h-[38px] w-fit items-center gap-2 rounded-[14px] border border-[var(--wc-accent)] bg-[var(--wc-accent)] px-4 text-[13px] leading-[18.85px] font-medium text-white outline-none hover:opacity-90 focus-visible:ring-2 focus-visible:ring-[var(--wc-accent)] focus-visible:ring-offset-2"
        >
          {copy.submit}
          <ArrowUpRightGlyph size={16}  />
        </button>
      </form>
    </div>
  );
}
