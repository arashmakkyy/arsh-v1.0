import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { SummarySection, type ActionState, type SummaryState } from "./summary";
import { Gauge, Segmented, Sparkline, StatusPill, accentLift, bandFor } from "./parts";
import { sampleAccount, samplePeriods } from "./sample-data";
import type { AccountHealthProps } from "./types";

export type {
  AccountHealthAccount,
  AccountHealthAction,
  AccountHealthInput,
  AccountHealthPeriod,
  AccountHealthProps,
  AccountHealthSignal,
  AccountHealthStatus,
} from "./types";

const DAY = 86_400_000;
const toDate = (d: Date | string) => (d instanceof Date ? d : new Date(`${d}T00:00:00`));
const fmtDate = (d: Date) =>
  d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

export function AccountHealth({
  account = sampleAccount,
  periods = samplePeriods,
  period: periodProp,
  defaultPeriod,
  onPeriodChange,
  summarize,
  onAction,
  model = { name: "Claude Sonnet 5.5" },
  asOf,
  className = "",
}: AccountHealthProps) {
  const reduced = useReducedMotion();
  const [internalPeriod, setInternalPeriod] = useState(defaultPeriod ?? periods[0]?.id);
  const periodId = periodProp ?? internalPeriod;
  const period = periods.find((p) => p.id === periodId) ?? periods[0];
  const [summary, setSummary] = useState<SummaryState>({ phase: "thinking" });
  const [actionState, setActionState] = useState<ActionState>("idle");
  const [announcement, setAnnouncement] = useState("");
  const abortRef = useRef<AbortController | null>(null);
  const actionAbortRef = useRef<AbortController | null>(null);
  const runRef = useRef(0);

  const runSummary = useCallback(() => {
    if (!period) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const run = ++runRef.current;
    setSummary({ phase: "thinking" });
    const finish = (text: string) => {
      if (runRef.current !== run) return;
      const words = text.split(/\s+/).filter(Boolean);
      if (reduced) {
        setSummary({ phase: "done", text, shown: words.length });
        return;
      }
      let shown = 0;
      setSummary({ phase: "streaming", text, shown });
      const tick = () => {
        if (runRef.current !== run) return;
        shown = Math.min(words.length, shown + 3 + Math.floor(Math.random() * 4));
        setSummary({ phase: shown >= words.length ? "done" : "streaming", text, shown });
        if (shown < words.length) window.setTimeout(tick, 34);
      };
      window.setTimeout(tick, 34);
    };
    const thinkMs = reduced ? 0 : 900;
    window.setTimeout(() => {
      if (runRef.current !== run) return;
      if (!summarize) {
        finish(period.summary);
        return;
      }
      summarize({ account, period }, controller.signal)
        .then(finish)
        .catch(() => {
          if (runRef.current === run && !controller.signal.aborted) setSummary({ phase: "error" });
        });
    }, thinkMs);
  }, [account, period, reduced, summarize]);

  useEffect(() => {
    setActionState("idle");
    runSummary();
    return () => abortRef.current?.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [period?.id]);

  if (!period) return null;

  const band = bandFor(period.score);
  const delta = period.score - period.previousScore;
  const asOfDate = asOf ? toDate(asOf) : account === sampleAccount ? new Date(Date.UTC(2026, 9, 27)) : new Date();
  const renewal = toDate(account.renewalDate);
  const termStart = toDate(account.termStart);
  const daysLeft = Math.max(0, Math.round((renewal.getTime() - asOfDate.getTime()) / DAY));
  const termPct = Math.max(
    0,
    Math.min(100, ((asOfDate.getTime() - termStart.getTime()) / Math.max(1, renewal.getTime() - termStart.getTime())) * 100),
  );

  const pickPeriod = (id: string) => {
    if (periodProp === undefined) setInternalPeriod(id);
    onPeriodChange?.(id);
  };

  const runAction = async () => {
    if (actionState === "pending" || actionState === "done") return;
    actionAbortRef.current?.abort();
    const controller = new AbortController();
    actionAbortRef.current = controller;
    setActionState("pending");
    try {
      if (onAction) await onAction(period.action, { account, period }, controller.signal);
      else await new Promise((r) => setTimeout(r, reduced ? 0 : 900));
      if (controller.signal.aborted) return;
      setActionState("done");
      setAnnouncement(
        onAction ? `${period.action.label} done.` : `${period.action.label} done. Simulated, no invite was sent.`,
      );
    } catch {
      if (!controller.signal.aborted) {
        setActionState("error");
        setAnnouncement(`${period.action.label} failed. Try again.`);
      }
    }
  };

  return (
    <section
      aria-label={`${account.name} account health`}
      className={`@container w-full max-w-[600px] text-[13px] leading-5 text-foreground ${className}`}
    >
      <div className="rounded-[20px] border border-border bg-surface @max-[520px]:rounded-none @max-[520px]:border-0 @max-[520px]:bg-transparent">
      <div className="p-6 @max-[520px]:p-4">
        <header className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            {account.logo}
            <div className="min-w-0">
              <h3 className="truncate text-[15px] leading-[16.5px] font-medium">
                <bdi dir="ltr">{account.name}</bdi>
              </h3>
              <p className="truncate text-xs leading-[18px] text-muted">
                <bdi dir="ltr">
                  {account.plan} · {account.arr}
                </bdi>
              </p>
            </div>
          </div>
          <Segmented options={periods} value={period.id} onChange={pickPeriod} label="Time range" />
        </header>

        <div className="mt-6 flex @max-[440px]:flex-col @max-[440px]:gap-4">
          <div className="flex min-w-0">
            <Gauge score={period.score} label={`Health score ${period.score}, ${band.label}`} />
            <div className="ms-4 w-[125px] min-w-0 @max-[440px]:w-auto">
              <StatusPill status={band.status} label={band.label} />
              <p className="mt-3.5 flex items-center gap-1 text-xs leading-[18px] whitespace-nowrap text-muted">
                {delta < 0 ? (
                  <ArrowDownRight size={14} strokeWidth={1.5} aria-hidden="true" className="shrink-0" />
                ) : (
                  <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true" className="shrink-0" />
                )}
                <span className="truncate">
                  <bdi dir="ltr">
                    {delta < 0 ? "Down" : "Up"} {Math.abs(delta)} pts in {period.spanLabel}
                  </bdi>
                </span>
              </p>
            </div>
          </div>
          <div className="ms-6 flex-1 border-s border-border-subtle ps-6 @max-[440px]:ms-0 @max-[440px]:border-s-0 @max-[440px]:border-t @max-[440px]:border-border-subtle @max-[440px]:ps-0 @max-[440px]:pt-4">
            <p className="text-xs leading-[18px] text-muted">
              <bdi dir="ltr">Renews {fmtDate(renewal)}</bdi>
            </p>
            <div className="mt-[5px] h-1 overflow-hidden rounded-sm bg-[color-mix(in_oklch,var(--foreground)_9%,transparent)]" aria-hidden="true">
              <div
                className="h-full rounded-sm bg-accent transition-[width] duration-500 ease-out dark:bg-[var(--ah-accent)]"
                style={{ width: `${termPct}%`, ["--ah-accent" as string]: accentLift }}
              />
            </div>
            <p className="mt-1 flex items-baseline gap-1.5">
              <span className="text-xl leading-7 font-medium tabular-nums">
                <bdi dir="ltr">{daysLeft}</bdi>
              </span>
              <span className="text-xs leading-[18px] text-muted">days left</span>
            </p>
          </div>
        </div>
      </div>

      <ul aria-label="Signals" className="border-t border-border-subtle px-6 @max-[520px]:px-4">
        {period.signals.map((signal, i) => (
          <li
            key={signal.id}
            className="flex h-12 items-center gap-3 border-b border-border-subtle last:border-b-0"
          >
            <span className="flex w-[14px] shrink-0 items-center" role="img" aria-label={signal.sourceLabel}>
              {signal.source}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate leading-5 font-medium">
                <bdi dir="ltr">{signal.label}</bdi>
                {signal.sourceLabel ? <span className="sr-only">, {signal.sourceLabel.toLowerCase()}</span> : null}
              </p>
              {signal.detail ? (
                <p className="truncate text-xs leading-[18px] text-muted">
                  <bdi dir="ltr">{signal.detail}</bdi>
                </p>
              ) : null}
            </div>
            <span className="@max-[520px]:hidden">
              <Sparkline trend={signal.trend ?? []} index={i} />
            </span>
            <span className="w-14 shrink-0 text-end tabular-nums">
              <bdi dir="ltr">{signal.value}</bdi>
            </span>
            <span className="flex w-[73px] shrink-0 justify-end">
              <StatusPill status={signal.status} />
            </span>
          </li>
        ))}
      </ul>

      <SummarySection
        period={period}
        summary={summary}
        actionState={actionState}
        announcement={announcement}
        model={model}
        reduced={!!reduced}
        onRegenerate={runSummary}
        onAction={runAction}
      />
      </div>
      <style>{`@keyframes ah-word { from { opacity: 0; } to { opacity: 1; } }`}</style>
    </section>
  );
}

export default AccountHealth;
