import { AlertTriangle, ArrowUpRight, Check, ChevronDown, XCircle } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { ProviderDay, ProviderHealth, ProviderStatusItem, ProviderStatusLabels } from "./types";
export const healthColor: Record<ProviderHealth, string> = { operational:"text-[color-mix(in_oklch,var(--tone-green)_88%,var(--tone-amber))]", degraded:"text-[color-mix(in_oklch,var(--tone-amber)_92%,var(--tone-rose))]", outage:"text-[color-mix(in_oklch,var(--tone-rose)_72%,var(--tone-amber))]" };
export const tickColor: Record<string, string> = { operational:"bg-[color-mix(in_oklab,var(--tone-green)_82%,var(--background))]", degraded:"bg-[color-mix(in_oklch,var(--tone-amber)_92%,var(--tone-rose))]", outage:"bg-[color-mix(in_oklch,var(--tone-rose)_72%,var(--tone-amber))]", nodata:"bg-border-strong" };
export function HealthIcon({ status, size = 14 }: { status: ProviderHealth; size?: number }) {
  const cls = `${healthColor[status]} shrink-0`;
  if (status === "operational") return <Check size={size} strokeWidth={1.5} className={cls} aria-hidden />;
  if (status === "degraded") return <AlertTriangle size={size} strokeWidth={1.5} className={cls} aria-hidden />;
  return <XCircle size={size} strokeWidth={1.5} className={cls} aria-hidden />;
}
export const fmtLatency = (ms?: number | null) => ms == null ? "—" : ms >= 1000 ? `${(ms / 1000).toFixed(2)} s` : `${Math.round(ms)} ms`;
export function dayStatus(d: ProviderDay): string { return d.status ?? (d.uptime == null ? "nodata" : d.uptime < 99 ? "outage" : d.uptime < 99.9 ? "degraded" : "operational"); }
export function paddedDays(p: ProviderStatusItem): ProviderDay[] {
  const days = (p.days ?? []).slice(-30); const pad: ProviderDay[] = [];
  for (let i = days.length; i < 30; i++) pad.push({ date:"", uptime:null });
  return [...pad, ...days];
}
export const uptimePct = (days: ProviderDay[]) => { const v = days.filter(d => d.uptime != null); return v.length ? v.reduce((a,d)=>a+(d.uptime??0),0)/v.length : null; };
export function fmtDay(d: ProviderDay, i: number, labels: ProviderStatusLabels) {
  if (i === 29) return labels.today;
  if (!d.date) return labels.noData;
  return new Date(`${d.date}T00:00:00Z`).toLocaleDateString("en-US", { month:"short", day:"numeric", timeZone:"UTC" });
}
export interface TipState { providerId: string; index: number; x: number; y: number }
export function UptimeBar({ p, labels, onTip, tipIndex }: { p: ProviderStatusItem; labels: ProviderStatusLabels; onTip: (t: TipState | null) => void; tipIndex: number | null }) {
  const days = paddedDays(p); const pct = uptimePct(days);
  const counts = { outage:0, degraded:0 }; days.forEach(d => { const s = dayStatus(d); if (s === "outage") counts.outage++; if (s === "degraded") counts.degraded++; });
  const parts = [counts.outage ? `${counts.outage} ${counts.outage === 1 ? "day" : "days"} with an outage` : "", counts.degraded ? `${counts.degraded} degraded` : ""].filter(Boolean).join(", ");
  const show = (el: HTMLElement, index: number) => { const bar = el.getBoundingClientRect(); const root = el.closest("[data-provider-root]")?.getBoundingClientRect();
    const rtl = getComputedStyle(el).direction === "rtl"; const pitch = bar.width / 30;
    onTip({ providerId:p.id, index, x: bar.left - (root?.left ?? 0) + (rtl ? bar.width - pitch * (index + 0.5) : pitch * (index + 0.5)), y: bar.top - (root?.top ?? 0) }); };
  const move = (e: React.PointerEvent<HTMLDivElement>) => { const r = e.currentTarget.getBoundingClientRect();
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    let i = Math.floor(((e.clientX - r.left) / r.width) * 30); if (rtl) i = 29 - i;
    show(e.currentTarget, Math.max(0, Math.min(29, i))); };
  return (
    <div role="button" tabIndex={0} aria-label={`${p.name} uptime over the last 30 days: ${pct == null ? labels.noData : `${pct.toFixed(2)}%`}${parts ? `, ${parts}` : ""}. Use the arrow keys to inspect each day.`}
      className="pointer-events-auto relative z-10 flex h-6 w-full min-w-0 cursor-pointer items-center gap-[2px] rounded-[4px] outline-none focus-visible:ring-2 focus-visible:ring-focus [@container(max-width:559px)]:h-5"
      onPointerMove={move} onPointerDown={move} onPointerLeave={() => onTip(null)} onBlur={() => onTip(null)}
      onFocus={e => show(e.currentTarget, tipIndex ?? 29)}
      onKeyDown={e => { const rtl = getComputedStyle(e.currentTarget).direction === "rtl"; let i = tipIndex ?? 29;
        if (e.key === "ArrowRight") i += rtl ? -1 : 1; else if (e.key === "ArrowLeft") i += rtl ? 1 : -1;
        else if (e.key === "Home") i = 0; else if (e.key === "End") i = 29;
        else if (e.key === "Escape") { onTip(null); return; } else return;
        e.preventDefault(); show(e.currentTarget, Math.max(0, Math.min(29, i))); }}>
      {days.map((d,i) => <span key={i} aria-hidden className={`h-6 min-w-0 flex-1 rounded-[2px] transition-colors duration-200 motion-reduce:transition-none [@container(max-width:559px)]:h-5 ${tickColor[dayStatus(d)]} ${tipIndex === i ? "opacity-60" : ""}`} />)}
    </div>
  );
}
const fmtAt = (at: Date | number | string) => typeof at === "string" ? at : new Date(at).toISOString().slice(11,16) + " UTC";
export function IncidentPanel({ p, labels, onOpen }: { p: ProviderStatusItem; labels: ProviderStatusLabels; onOpen?: () => void }) {
  const inc = p.incident!; const updates = inc.updates; const first = updates[updates.length-1]; const last = updates[0];
  const stageLabel = (s: string) => s[0]!.toUpperCase() + s.slice(1);
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 ps-10 pe-3 pb-4 [@container(max-width:559px)]:grid-cols-1">
      <div className="min-w-0">
        <p className="text-[13px] font-medium leading-5"><bdi dir="ltr">{inc.title}</bdi></p>
        <p className="text-xs leading-4 text-muted"><bdi dir="ltr">{labels.started} {first ? fmtAt(first.at) : ""}{last && last !== first ? ` · ${last.stage === "resolved" ? labels.resolved : labels.updated} ${fmtAt(last.at)}` : ""}</bdi></p>
      </div>
        <ol className="col-span-2 row-start-2 mt-4 space-y-2.5 [@container(max-width:559px)]:col-span-1">
          {updates.map((u,i) => (
            <li key={i} className="relative ps-5">
              <span aria-hidden className={`absolute start-0 top-[7px] size-1.5 rounded-full ${i === 0 ? "bg-foreground" : "bg-border-strong"}`} />
              {i < updates.length-1 && <span aria-hidden className="absolute start-[2.5px] top-4 h-[calc(100%-4px)] w-px bg-border" />}
              <p className="text-[13px] leading-5"><span className="font-medium">{stageLabel(u.stage)}</span>{" "}
                <span className="text-xs text-muted"><bdi dir="ltr">{fmtAt(u.at)}</bdi></span></p>
              <p className="text-[13px] leading-5 text-secondary"><bdi dir="ltr">{u.message}</bdi></p>
            </li>))}
        </ol>
      {onOpen && <button type="button" onClick={onOpen} className="col-start-2 row-start-1 inline-flex [@container(max-width:559px)]:col-start-1 [@container(max-width:559px)]:row-auto h-8 shrink-0 cursor-pointer items-center gap-1 self-start rounded-[13px] px-2 text-[13px] font-medium text-secondary transition-colors hover:bg-surface hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus [@container(max-width:559px)]:order-3 [@container(max-width:559px)]:mt-2 [@container(max-width:559px)]:h-11 [@container(max-width:559px)]:justify-self-start">
        {labels.statusPage}<ArrowUpRight size={14} strokeWidth={1.5} aria-hidden className="rtl:-scale-x-100" /></button>}
    </div>
  );
}
export function Row({ p, labels, expanded, onToggle, onTip, tipIndex, onOpen }: { p: ProviderStatusItem; labels: ProviderStatusLabels; expanded: boolean; onToggle: () => void; onTip: (t: TipState | null) => void; tipIndex: number | null; onOpen?: () => void }) {
  const reduce = useReducedMotion(); const days = paddedDays(p); const pct = uptimePct(days);
  const grid = "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 px-3 [@container(min-width:560px)]:grid-cols-[230px_108px_60px_minmax(0,1fr)_52px_16px]";
  return (
    <li className={`relative rounded-[14px] ${expanded ? "bg-surface-muted" : ""}`}>
      {p.incident && <button type="button" aria-expanded={expanded} aria-controls={`incident-${p.id}`}
        aria-label={`${p.name}, ${labels[p.status]}. ${expanded ? labels.hideIncident : labels.showIncident}: ${p.incident.title}`}
        onClick={onToggle} className="absolute inset-x-0 top-0 z-[1] h-14 w-full cursor-pointer rounded-[14px] outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus [@container(max-width:559px)]:h-24" />}
      <div className={`pointer-events-none relative ${grid} h-14 [@container(max-width:559px)]:h-24 [@container(max-width:559px)]:grid-rows-[auto_auto] [@container(max-width:559px)]:content-center [@container(max-width:559px)]:gap-y-1.5`}>
        <div className="col-start-1 row-start-1 flex min-w-0 items-center gap-3">
          <span className="grid size-4 shrink-0 place-items-center">{p.mark}</span>
          <span className="min-w-0">
            <span className="block truncate text-[13px] font-medium leading-5"><bdi dir="ltr">{p.name}</bdi></span>
            {p.detail && <span className="block truncate text-xs leading-4 text-muted [@container(max-width:559px)]:hidden"><bdi dir="ltr">{p.detail}</bdi></span>}
            <span className={`mt-0.5 hidden items-center gap-1.5 text-xs leading-5 [@container(max-width:559px)]:flex ${healthColor[p.status]}`}><HealthIcon status={p.status} />{labels[p.status]}</span>
          </span>
        </div>
        <span className={`hidden items-center gap-1.5 text-xs leading-5 [@container(min-width:560px)]:flex ${healthColor[p.status]}`}><HealthIcon status={p.status} />{labels[p.status]}</span>
        <span className="text-end text-xs tabular-nums text-secondary [@container(max-width:559px)]:col-start-2 [@container(max-width:559px)]:row-start-1"><bdi dir="ltr">{fmtLatency(p.latencyMs)}</bdi></span>
        <span className="flex min-w-0 items-center gap-3 [@container(max-width:559px)]:col-span-2 [@container(max-width:559px)]:ps-7">
          <UptimeBar p={p} labels={labels} onTip={onTip} tipIndex={tipIndex} />
          <span className="w-[52px] shrink-0 text-end text-xs tabular-nums text-secondary [@container(min-width:560px)]:hidden"><bdi dir="ltr">{pct == null ? "—" : `${pct.toFixed(2)}%`}</bdi></span>
        </span>
        <span className="hidden text-end text-xs tabular-nums text-secondary [@container(min-width:560px)]:block"><bdi dir="ltr">{pct == null ? "—" : `${pct.toFixed(2)}%`}</bdi></span>
        <span className="hidden justify-self-end text-muted [@container(min-width:560px)]:block">{p.incident && <ChevronDown size={16} strokeWidth={1.5} aria-hidden className={`transition-transform duration-200 motion-reduce:transition-none ${expanded ? "rotate-180" : ""}`} />}</span>
        {p.incident && <span className="absolute end-3 top-3 text-muted [@container(min-width:560px)]:hidden"><ChevronDown size={16} strokeWidth={1.5} aria-hidden className={`transition-transform duration-200 motion-reduce:transition-none ${expanded ? "rotate-180" : ""}`} /></span>}
      </div>
      <AnimatePresence initial={false}>
        {expanded && p.incident && (
          <motion.div id={`incident-${p.id}`} initial={{ height:0, opacity:0 }} animate={{ height:"auto", opacity:1 }} exit={{ height:0, opacity:0 }}
            transition={reduce ? { duration:0 } : { type:"spring", visualDuration:0.24, bounce:0 }} className="relative overflow-hidden">
            <IncidentPanel p={p} labels={labels} onOpen={onOpen} />
          </motion.div>)}
      </AnimatePresence>
    </li>
  );
}
