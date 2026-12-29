import { RefreshCw } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { HealthIcon, Row, dayStatus, fmtDay, paddedDays, type TipState } from "./parts";
import { SAMPLE_ERROR, sampleProviders } from "./sample-providers";
import { DEFAULT_LABELS, type ProviderIncident, type ProviderStatusItem, type ProviderStatusLabels } from "./types";
export interface ProviderStatusProps {
  providers?: ProviderStatusItem[]; onRefresh?: (signal: AbortSignal) => Promise<ProviderStatusItem[] | void>;
  refreshInterval?: number | null; loading?: boolean; error?: string | null; title?: string;
  expandedId?: string | null; defaultExpandedId?: string | null; onExpandedChange?: (id: string | null) => void;
  onOpenIncident?: (provider: ProviderStatusItem, incident: ProviderIncident) => void;
  footnote?: ReactNode; notice?: string; labels?: Partial<ProviderStatusLabels>; className?: string;
}
export function ProviderStatus(props: ProviderStatusProps) {
  const labels = { ...DEFAULT_LABELS, ...props.labels };
  const sample = props.providers === undefined && !props.onRefresh;
  const [check, setCheck] = useState(0);
  const [fetched, setFetched] = useState<ProviderStatusItem[] | null>(null);
  const providers = props.providers ?? fetched ?? sampleProviders(check);
  const interval = props.refreshInterval === undefined ? (sample ? 8000 : 30000) : props.refreshInterval;
  const canRefresh = sample || !!props.onRefresh;
  const [seconds, setSeconds] = useState(interval ? Math.ceil(interval / 1000) : 0);
  const [checking, setChecking] = useState(false);
  const [refreshError, setRefreshError] = useState<string | null>(null);
  const [announce, setAnnounce] = useState("");
  const [tip, setTip] = useState<TipState | null>(null);
  const [innerExpanded, setInnerExpanded] = useState<string | null>(props.defaultExpandedId ?? (sample ? "openai" : null));
  const expanded = props.expandedId === undefined ? innerExpanded : props.expandedId;
  const rootRef = useRef<HTMLElement>(null); const abortRef = useRef<AbortController | null>(null);
  const visibleRef = useRef(true); const checkRef = useRef(0);
  const error = props.error ?? refreshError;
  const runRefresh = useCallback(async () => {
    if (!canRefresh || checking) return;
    abortRef.current?.abort(); const ctl = new AbortController(); abortRef.current = ctl;
    setChecking(true);
    try {
      await new Promise(r => setTimeout(r, 650));
      if (sample) { const next = checkRef.current + 1;
        if (next % 11 === 6) throw new Error(SAMPLE_ERROR);
        checkRef.current = next; setCheck(next);
      } else if (props.onRefresh) { const res = await props.onRefresh(ctl.signal); if (res) setFetched(res); }
      setRefreshError(null); setAnnounce(sample ? "Simulated, no requests were sent." : "");
      setSeconds(interval ? Math.ceil(interval / 1000) : 0);
    } catch (e) { if (!ctl.signal.aborted) { const msg = e instanceof Error ? e.message : String(e);
      setRefreshError(msg); setAnnounce(msg); setSeconds(Math.min(10, interval ? Math.ceil(interval / 1000) : 10)); } }
    finally { if (!ctl.signal.aborted) setChecking(false); }
  }, [canRefresh, checking, sample, props, interval]);
  const refreshRef = useRef(runRefresh); refreshRef.current = runRefresh;
  useEffect(() => { const el = rootRef.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { visibleRef.current = !!e?.isIntersecting; }, { threshold: 0.05 });
    io.observe(el); return () => io.disconnect(); }, []);
  useEffect(() => { if (!canRefresh || !interval) return;
    const t = setInterval(() => { if (!visibleRef.current || document.hidden) return;
      setSeconds(s => { if (s <= 1) { void refreshRef.current(); return Math.ceil(interval / 1000); } return s - 1; }); }, 1000);
    return () => clearInterval(t); }, [canRefresh, interval]);
  useEffect(() => () => abortRef.current?.abort(), []);
  const counts = { outage:0, degraded:0, operational:0 }; providers.forEach(p => counts[p.status]++);
  const summary = error ?? (counts.outage + counts.degraded === 0 ? labels.allOperational :
    [counts.outage ? `${counts.outage} outage` : "", counts.degraded ? `${counts.degraded} degraded` : "", `${counts.operational} operational`].filter(Boolean).join(" · "));
  const worst = counts.outage ? "outage" : counts.degraded ? "degraded" : "operational";
  const tipProvider = tip ? providers.find(p => p.id === tip.providerId) : undefined;
  const tipDay = tipProvider && tip ? paddedDays(tipProvider)[tip.index] : undefined;
  const toggle = (id: string) => { const next = expanded === id ? null : id; setInnerExpanded(next); props.onExpandedChange?.(next); };
  const ringPct = interval ? Math.max(0, Math.min(1, seconds / (interval / 1000))) : 0;
  return (
    <section ref={rootRef} data-provider-root aria-label={props.title ?? "AI providers"}
      className={`@container relative w-full rounded-[20px] border border-border bg-surface p-2 text-[13px] leading-5 text-foreground [@container(max-width:559px)]:rounded-none [@container(max-width:559px)]:border-0 [@container(max-width:559px)]:bg-transparent ${props.className ?? ""}`}>
      <header className="relative grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 px-3 pt-3 [@container(max-width:559px)]:pt-5">
        <div className="contents">
          <h2 className="text-sm font-medium leading-[15.4px]">{props.title ?? "AI providers"}</h2>
          <p className={`col-span-2 row-start-2 mt-0.5 flex items-center gap-1.5 text-xs leading-5 ${error ? "text-[color-mix(in_oklch,var(--tone-rose)_72%,var(--tone-amber))]" : "text-secondary"}`}>
            <HealthIcon status={error ? "outage" : worst} />
            <span key={summary} className="truncate"><bdi dir="ltr">{summary}</bdi></span>
          </p>
        </div>
        {canRefresh && (
          <div className="absolute end-3 top-[13px] flex shrink-0 [@container(max-width:559px)]:top-1 items-center gap-1.5 text-xs text-secondary">
            <span aria-hidden className="whitespace-nowrap"><bdi dir="ltr">{checking ? labels.checking : `${error ? labels.retryIn : labels.refreshIn} ${seconds}s`}</bdi></span>
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden className={checking ? "animate-spin motion-reduce:animate-none" : ""}>
              <circle cx="7" cy="7" r="5.5" fill="none" strokeWidth="1.5" className="stroke-border-strong" />
              <circle cx="7" cy="7" r="5.5" fill="none" strokeWidth="1.5" strokeLinecap="round" className="stroke-text-secondary transition-[stroke-dashoffset] duration-1000 ease-linear motion-reduce:transition-none"
                strokeDasharray={34.56} strokeDashoffset={checking ? 24 : 34.56 * (1 - ringPct)} transform="rotate(-90 7 7)" />
            </svg>
            <button type="button" aria-label={labels.refreshNow} onClick={() => void runRefresh()}
              className="grid size-8 cursor-pointer place-items-center rounded-[13px] text-secondary transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus [@container(max-width:559px)]:size-11">
              <RefreshCw size={14} strokeWidth={1.5} aria-hidden className={checking ? "animate-spin motion-reduce:animate-none" : ""} />
            </button>
          </div>)}
      </header>
      <div aria-hidden className="mt-3 hidden grid-cols-[230px_108px_60px_minmax(0,1fr)_52px_16px] gap-x-3 px-3 text-xs leading-4 text-muted [@container(min-width:560px)]:grid">
        <span>{labels.provider}</span><span>{labels.status}</span><span className="text-end">{labels.p50}</span><span>{labels.last30}</span><span /><span />
      </div>
      {props.loading ? (
        <ul className="mt-1" aria-busy="true">{providers.length ? providers.map(p => <li key={p.id} className="flex h-14 items-center gap-3 px-3 [@container(max-width:559px)]:h-24"><span className="h-3 w-40 animate-pulse rounded bg-surface-muted motion-reduce:animate-none" /><span className="ms-auto h-6 w-44 animate-pulse rounded bg-surface-muted motion-reduce:animate-none" /></li>)
          : Array.from({length:6},(_,i)=><li key={i} className="flex h-14 items-center px-3"><span className="h-3 w-40 animate-pulse rounded bg-surface-muted motion-reduce:animate-none" /></li>)}</ul>
      ) : (
        <ul className="mt-1 [@container(max-width:559px)]:mt-3">
          {providers.map(p => <Row key={p.id} p={p} labels={labels} expanded={expanded === p.id} onToggle={() => toggle(p.id)}
            onTip={setTip} tipIndex={tip?.providerId === p.id ? tip.index : null}
            onOpen={p.incident && (props.onOpenIncident || p.incident.url) ? () => props.onOpenIncident ? props.onOpenIncident(p, p.incident!) : window.open(p.incident!.url, "_blank") : undefined} />)}
        </ul>)}
      {(props.footnote ?? (sample ? "Simulated uptime over 30 days." : undefined)) && (
        <p className="px-3 py-2 text-xs leading-4 text-muted">{props.footnote ?? "Simulated uptime over 30 days."}</p>)}
      {tip && tipDay && (
        <div role="tooltip" className="pointer-events-none absolute z-20 min-w-[172px] max-w-[220px] -translate-x-1/2 rounded-[12px] border border-border bg-surface px-3 py-2.5 text-xs leading-4 text-foreground shadow-[0_8px_24px_rgb(0_0_0/0.08),0_2px_6px_rgb(0_0_0/0.06)] rtl:translate-x-1/2"
          style={{ insetInlineStart: tip.x, top: tip.y - 64 }}>
          <p className="flex items-baseline justify-between gap-6">
            <span className="font-medium"><bdi dir="ltr">{fmtDay(tipDay, tip.index, labels)}</bdi></span>
            <span className="tabular-nums text-secondary"><bdi dir="ltr">{tipDay.uptime == null ? labels.noData : `${tipDay.uptime.toFixed(tipDay.uptime % 1 ? 2 : 0)}%`}</bdi></span>
          </p>
          <p className={`mt-1 flex items-center gap-1.5 ${dayStatus(tipDay) === "nodata" ? "text-muted" : ""}`}>
            {dayStatus(tipDay) !== "nodata" && <HealthIcon status={dayStatus(tipDay) as "operational" | "degraded" | "outage"} size={12} />}
            <span className={dayStatus(tipDay) === "operational" ? "text-[color-mix(in_oklch,var(--tone-green)_88%,var(--tone-amber))]" : dayStatus(tipDay) === "degraded" ? "text-[color-mix(in_oklch,var(--tone-amber)_92%,var(--tone-rose))]" : dayStatus(tipDay) === "outage" ? "text-[color-mix(in_oklch,var(--tone-rose)_72%,var(--tone-amber))]" : ""}>
              <bdi dir="ltr">{tipDay.note ?? (dayStatus(tipDay) === "operational" ? labels.noIncidents : dayStatus(tipDay) === "nodata" ? labels.noData : labels[dayStatus(tipDay) as "degraded" | "outage"])}</bdi>
            </span>
          </p>
        </div>)}
      <span aria-live="polite" className="sr-only">{props.notice ?? announce}{tip && tipDay ? ` ${fmtDay(tipDay, tip.index, labels)} ${tipDay.uptime ?? ""}` : ""}</span>
    </section>
  );
}
