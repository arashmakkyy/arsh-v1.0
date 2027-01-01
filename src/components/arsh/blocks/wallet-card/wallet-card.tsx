import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion } from "motion/react";
import { BalanceChart } from "./chart";
import { cn } from "./cn";
import {
  DEFAULT_LABELS,
  DEMO_ADD_CENTS,
  formatMoney,
  formatSigned,
  INITIAL_CHANGE_CENTS,
  INITIAL_ENTRIES,
  PERIODS,
  RESERVE_BALANCE_CENTS,
  type WalletAction,
  type WalletCardLabels,
  type WalletEntry,
  type WalletId,
  type WalletPeriod,
} from "./data";
import { ArrowUpRightGlyph, CardGlyph, EyeGlyph, EyeOffGlyph, PlusGlyph, SwapGlyph } from "./icons";
import { WalletHeader } from "./header";
import { motionTokens, pickTransition } from "./motion";
import { ActionPanel, ActivityPanel } from "./panels";

export interface WalletCardProps {
  initialBalanceCents?: number;
  labels?: Partial<WalletCardLabels>;
  className?: string;
}

const ACTIONS: Array<{ id: WalletAction; Icon: typeof PlusGlyph }> = [
  { id: "send", Icon: ArrowUpRightGlyph },
  { id: "deposit", Icon: PlusGlyph },
  { id: "swap", Icon: SwapGlyph },
  { id: "buy", Icon: CardGlyph },
];

export function WalletCard({ initialBalanceCents = 1_248_032, labels: labelOverrides, className }: WalletCardProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const reduced = useReducedMotion() ?? false;
  const [wallet, setWallet] = useState<WalletId>("main");
  const [balances, setBalances] = useState<Record<WalletId, number>>({ main: initialBalanceCents, reserve: RESERVE_BALANCE_CENTS });
  const [changes, setChanges] = useState(INITIAL_CHANGE_CENTS);
  const [entries, setEntries] = useState<Record<WalletId, WalletEntry[]>>(INITIAL_ENTRIES);
  const [hidden, setHidden] = useState(false);
  const [period, setPeriod] = useState<WalletPeriod>("1M");
  const [scrub, setScrub] = useState<number | null>(null);
  const [action, setAction] = useState<WalletAction | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState(labels.demoWallet);
  const actionRefs = useRef<Partial<Record<WalletAction, HTMLButtonElement | null>>>({});
  const seq = useRef(0);

  const balance = balances[wallet];
  const spec = PERIODS.find((p) => p.id === period) ?? PERIODS[1]!;
  const scrubCents = scrub === null ? null : Math.round(balance * spec.fractions[scrub]!);
  const shownCents = scrubCents ?? balance;

  const tween = useMotionValue(balance);
  const [tweened, setTweened] = useState(balance);
  useMotionValueEvent(tween, "change", (v) => setTweened(Math.round(v)));
  useEffect(() => {
    const controls = animate(tween, balance, reduced ? { duration: 0 } : { duration: 0.75, ease: motionTokens.ease.standard });
    return () => controls.stop();
  }, [balance, reduced, tween]);

  const walletName = (id: WalletId) => (id === "main" ? labels.mainWallet : labels.reserveWallet);
  const other: WalletId = wallet === "main" ? "reserve" : "main";

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = entries[wallet];
    return q ? list.filter((e) => `${e.title} ${e.detail}`.toLowerCase().includes(q)) : list;
  }, [entries, query, wallet]);

  const applyDelta = (id: WalletId, delta: number, entry: WalletEntry) => {
    setBalances((b) => ({ ...b, [id]: b[id] + delta }));
    setChanges((c) => ({ ...c, [id]: c[id] + delta }));
    setEntries((e) => ({ ...e, [id]: [entry, ...e[id]] }));
  };
  const newEntry = (kind: WalletEntry["kind"], title: string, detail: string, amountCents: number): WalletEntry => ({
    id: `entry-${++seq.current}`,
    kind,
    title,
    detail,
    amountCents,
  });

  const handleSubmit = (submitted: WalletAction, cents: number, recipient: string) => {
    if (submitted === "send") {
      applyDelta(wallet, -cents, newEntry("sent", `To ${recipient}`, labels.justNowActivity, -cents));
      setStatus(`${formatMoney(cents)} sent.`);
    } else if (submitted === "deposit") {
      applyDelta(wallet, cents, newEntry("added", "Deposit", labels.justNowActivity, cents));
      setStatus(`${formatMoney(cents)} added to ${walletName(wallet)}.`);
    } else if (submitted === "buy") {
      applyDelta(wallet, -cents, newEntry("index", "Index fund purchase", labels.justNowActivity, -cents));
      setStatus(`${formatMoney(cents)} used to buy shares.`);
    } else {
      applyDelta(wallet, -cents, newEntry("transfer", `Moved to ${walletName(other)}`, labels.justNowTransfer, -cents));
      applyDelta(other, cents, newEntry("transfer", `Moved from ${walletName(wallet)}`, labels.justNowTransfer, cents));
      setStatus(`${formatMoney(cents)} moved to ${walletName(other)}.`);
    }
    setAction(null);
    actionRefs.current[submitted]?.focus();
  };

  return (
    <section
      aria-label={labels.walletPreview}
      className={cn(
        "@container relative w-full max-w-[660px] overflow-hidden rounded-[24px] border border-border bg-surface text-[14px] leading-[20.3px] tracking-[-0.07px] text-foreground",
        "[--wc-accent:var(--accent)] [--wc-muted:color-mix(in_oklab,var(--foreground)_56.5%,var(--surface))]",
        "dark:[--wc-accent:oklch(from_var(--accent)_calc(l+0.05)_c_h)]",
        className,
      )}
    >
      <WalletHeader
        wallet={wallet}
        balances={balances}
        walletName={walletName}
        onWallet={(id) => { setWallet(id); setScrub(null); setExpanded(false); setQuery(""); }}
        searchOpen={searchOpen}
        onToggleSearch={() => { setSearchOpen((open) => !open); setQuery(""); setAction(null); }}
        labels={labels}
      />

      <div className="px-7 pt-6 pb-5 @max-[420px]:px-5">
        <div className="flex h-8 items-center gap-2 text-[13px] leading-[18.85px] text-secondary">
          <span aria-live="polite">{scrub === null ? labels.availableBalance : spec.labels[scrub]}</span>
          <button
            type="button"
            aria-label={hidden ? labels.showBalance : labels.hideBalance}
            onClick={() => setHidden((h) => !h)}
            className="flex h-8 w-7 items-center justify-center rounded-[13px] text-[var(--wc-muted)] outline-none hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-[var(--wc-accent)]"
          >
            {hidden ? <EyeOffGlyph size={16} /> : <EyeGlyph size={16} />}
          </button>
        </div>
        <div
          aria-live="polite"
          aria-label={hidden ? labels.balanceHidden : undefined}
          className="mt-2 flex h-[38px] items-center font-[family-name:var(--font-display)] text-[clamp(20px,7.95cqw,32px)] leading-[1.1] font-medium tracking-[-0.03em] tabular-nums"
        >
          <bdi dir="ltr">{hidden ? "$ ••••••" : formatMoney(scrub === null ? tweened : shownCents)}</bdi>
        </div>
        <div className="mt-2 flex h-[23.3px] items-center">
          <span className="inline-flex items-center gap-1 rounded-full border border-[color-mix(in_oklab,var(--success)_20%,var(--surface))] bg-[color-mix(in_oklab,var(--success)_8%,var(--surface))] px-2 py-[2px] text-[13px] leading-[17.33px] font-medium tracking-normal text-success">
            {!hidden ? <ArrowUpRightGlyph size={16}  /> : null}
            <bdi dir="ltr">{hidden ? "••••" : formatSigned(changes[wallet])}</bdi>
            <span className="text-[var(--wc-muted)]">{labels.thisMonth}</span>
          </span>
        </div>
        <BalanceChart
          period={period}
          balanceCents={balance}
          scrub={scrub}
          onScrub={setScrub}
          onPeriod={(p) => {
            setPeriod(p);
            setScrub(null);
          }}
          labels={labels}
          reduced={reduced}
        />
      </div>

      <div className="grid grid-cols-4 gap-[10px] px-7 pb-[25px] @max-[420px]:gap-[6px] @max-[420px]:px-4 @max-[420px]:pb-[21px]">
        {ACTIONS.map(({ id, Icon }) => {
          const pressed = action === id;
          return (
            <button
              key={id}
              ref={(el) => { actionRefs.current[id] = el; }}
              type="button"
              aria-pressed={pressed}
              aria-controls="wallet-detail"
              onClick={() => setAction(pressed ? null : id)}
              className={cn(
                "flex h-[76px] flex-col items-center justify-center gap-2 rounded-[14px] border bg-surface text-[13px] leading-[18.85px] font-medium tracking-normal outline-none focus-visible:ring-2 focus-visible:ring-[var(--wc-accent)] @max-[420px]:h-[68px]",
                pressed
                  ? "border-border bg-surface-muted text-[var(--wc-accent)]"
                  : "border-[color-mix(in_oklab,var(--foreground)_3.6%,var(--surface))] text-foreground hover:bg-surface-muted",
              )}
            >
              <Icon size={20} className="text-[var(--wc-accent)]" />
              {labels[id]}
            </button>
          );
        })}
      </div>

      <div id="wallet-detail" className="min-h-[264px] border-t border-[color-mix(in_oklab,var(--foreground)_3.2%,var(--surface))]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={action ?? "activity"}
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 6, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4, filter: "blur(4px)" }}
            transition={pickTransition(reduced, { duration: motionTokens.duration.standard, ease: motionTokens.ease.enter })}
          >
            {action ? (
              <ActionPanel
                action={action}
                otherWalletName={walletName(other)}
                onClose={() => { setAction(null); actionRefs.current[action]?.focus(); }}
                onSubmit={handleSubmit}
                labels={labels}
              />
            ) : (
              <ActivityPanel
                entries={filtered}
                expanded={expanded}
                searchOpen={searchOpen}
                query={query}
                onQuery={setQuery}
                onToggleExpanded={() => setExpanded((e) => !e)}
                labels={labels}
                reduced={reduced}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex h-[59px] items-center justify-between gap-2 border-t border-[color-mix(in_oklab,var(--foreground)_3.2%,var(--surface))] px-7 pt-3 pb-[14px] @max-[420px]:h-[61px] @max-[420px]:px-5 @max-[420px]:pb-4">
        <span role="status" className="min-w-0 truncate text-[13px] leading-[18.85px] text-[var(--wc-muted)] @max-[280px]:text-[12px]">
          <bdi dir="auto">{status}</bdi>
        </span>
        <button
          type="button"
          onClick={() => {
            applyDelta(wallet, DEMO_ADD_CENTS, newEntry("added", "Added funds", labels.justNowActivity, DEMO_ADD_CENTS));
            setStatus(`${formatMoney(DEMO_ADD_CENTS)} added to ${walletName(wallet)}.`);
          }}
          className="flex h-8 shrink-0 items-center gap-2 rounded-[13px] px-3 text-[13px] leading-[18.85px] font-medium tracking-normal text-secondary outline-none hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-[var(--wc-accent)]"
        >
          <PlusGlyph size={16} />
          <bdi dir="ltr">{labels.addDemo}</bdi>
        </button>
      </div>
    </section>
  );
}
