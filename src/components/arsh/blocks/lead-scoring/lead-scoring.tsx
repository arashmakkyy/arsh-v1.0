import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { ChevronDown, CircleDashed } from "lucide-react";
import { ClaudeLogo, HubSpotLogo } from "./brand-icons";
import { cn } from "./cn";
import { leadScoringSamples } from "./data";
import { motionTokens, pickTransition } from "./motion";
import { LeadPanel, type PushState } from "./panel";
import { CompanyMark, ScoreRing, ShimmerText } from "./parts";
import {
  CRM_LABEL, fitBand, leadScore,
  type Lead, type LeadCrmId, type LeadScoringProps, type LeadSort,
} from "./types";

export function LeadScoring({
  leads: leadsProp, title = "Inbound leads", description,
  sort: sortProp, defaultSort, onSortChange,
  crms = ["hubspot", "salesforce"], onPush, onRescore,
  autoPlay, defaultExpandedId = null, className,
}: LeadScoringProps) {
  const sample = leadsProp == null;
  const leads = leadsProp ?? leadScoringSamples;
  const playIntro = autoPlay ?? sample;
  const reduced = useReducedMotion();
  const rootRef = useRef<HTMLElement>(null);
  const inView = useInView(rootRef, { once: true, amount: 0.35 });

  const [sortState, setSortState] = useState<LeadSort>(defaultSort ?? (playIntro ? "newest" : "score"));
  const sort = sortProp ?? sortState;
  const [expandedId, setExpandedId] = useState<string | null>(defaultExpandedId);
  const [scoringIds, setScoringIds] = useState<ReadonlySet<string>>(
    () => new Set(playIntro ? leads.map((l) => l.id) : []));
  const [crmByLead, setCrmByLead] = useState<Record<string, LeadCrmId>>({});
  const [pushByLead, setPushByLead] = useState<Record<string, PushState>>({});
  const [synced, setSynced] = useState<Record<string, LeadCrmId[]>>({});
  const [announce, setAnnounce] = useState("");
  const [rescoring, setRescoring] = useState(false);
  const timers = useRef<number[]>([]);
  const abortRef = useRef<AbortController | null>(null);
  const playedRef = useRef(false);

  const later = useCallback((ms: number, fn: () => void) => {
    timers.current.push(window.setTimeout(fn, reduced ? Math.min(ms, 60) : ms));
  }, [reduced]);

  useEffect(() => () => {
    timers.current.forEach(clearTimeout);
    abortRef.current?.abort();
  }, []);

  const setSort = useCallback((next: LeadSort) => {
    setSortState(next);
    onSortChange?.(next);
  }, [onSortChange]);

  const push = useCallback(async (lead: Lead, crm: LeadCrmId) => {
    setPushByLead((p) => ({ ...p, [lead.id]: "pushing" }));
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      if (onPush) await onPush(lead, crm, controller.signal);
      else await new Promise((r) => setTimeout(r, reduced ? 60 : 1200));
      if (controller.signal.aborted) return;
      setPushByLead((p) => ({ ...p, [lead.id]: "done" }));
      setSynced((s) => ({ ...s, [lead.id]: [...new Set([...(s[lead.id] ?? []), crm])] }));
      setAnnounce(onPush
        ? `${lead.name} added to ${CRM_LABEL[crm]} with an open deal.`
        : `${lead.name} added to ${CRM_LABEL[crm]} with an open deal. Simulated, nothing was sent.`);
    } catch {
      if (controller.signal.aborted) return;
      setPushByLead((p) => ({ ...p, [lead.id]: "error" }));
      setAnnounce(`Couldn't push ${lead.name} to ${CRM_LABEL[crm]}. Try again.`);
    }
  }, [onPush, reduced]);

  // Intro: scores land, list re-sorts by score, top lead opens and is pushed.
  useEffect(() => {
    if (!playIntro || !inView || playedRef.current) return;
    playedRef.current = true;
    const top = [...leads].sort((a, b) => leadScore(b) - leadScore(a))[0];
    later(900, () => setScoringIds(new Set()));
    later(1750, () => { if (sortProp == null) setSortState("score"); });
    later(2550, () => { if (top) setExpandedId(top.id); });
    later(3500, () => { if (top) void push(top, crms[0] ?? "hubspot"); });
  }, [playIntro, inView, leads, later, push, crms, sortProp]);

  const rescore = useCallback(() => {
    if (onRescore) { onRescore(); return; }
    if (rescoring) return;
    setRescoring(true);
    setScoringIds(new Set(leads.map((l) => l.id)));
    setAnnounce(`Rescoring ${leads.length} leads.`);
    later(1100, () => {
      setScoringIds(new Set());
      setRescoring(false);
      setAnnounce("Leads rescored.");
    });
  }, [onRescore, rescoring, leads, later]);

  const ordered = useMemo(() => {
    const list = [...leads];
    if (sort === "score") list.sort((a, b) => leadScore(b) - leadScore(a));
    return list;
  }, [leads, sort]);

  const onRowKey = (e: React.KeyboardEvent, index: number) => {
    const keys = ["ArrowDown", "ArrowUp", "Home", "End"];
    if (!keys.includes(e.key)) return;
    e.preventDefault();
    const next = e.key === "Home" ? 0 : e.key === "End" ? ordered.length - 1
      : Math.min(ordered.length - 1, Math.max(0, index + (e.key === "ArrowDown" ? 1 : -1)));
    rootRef.current?.querySelectorAll<HTMLButtonElement>("[data-ls-row]")[next]?.focus();
  };

  const meta = rescoring || (playIntro && scoringIds.size > 0)
    ? `Scoring ${leads.length} leads`
    : description ?? `${leads.length} new today`;

  return (
    <section ref={rootRef}
      className={cn("@container relative overflow-clip rounded-[20px] border border-border bg-surface text-foreground",
        "[--ls-accent:var(--accent)] [--ls-good:var(--success)] [--ls-mid:var(--warning)] [--ls-weak:var(--text-muted)]",
        "[--ls-tint:color-mix(in_oklab,var(--accent)_7%,var(--surface))]",
        "dark:[--ls-accent:oklch(from_var(--accent)_calc(min(l_+_0.17,0.72))_c_h)]",
        "dark:[--ls-tint:color-mix(in_oklab,var(--accent)_16%,var(--surface))]", className)}>
      <header className="flex flex-wrap items-start gap-2 border-b border-border-subtle px-3.5 py-3.5 min-[460px]:min-h-[69px] min-[460px]:flex-nowrap min-[460px]:gap-3 min-[460px]:ps-5 min-[460px]:pe-4 min-[460px]:py-4">
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-[family-name:var(--font-display)] text-[15px] leading-[16.5px] font-medium tracking-[-0.45px]">
            <bdi dir="auto">{title}</bdi>
          </h3>
          <p className="flex items-center gap-1.5 text-xs leading-5 text-muted">
            <span aria-hidden="true" className="grid w-3.5 shrink-0 place-items-center overflow-visible"><ClaudeLogo size={14} className="translate-x-px" /></span>
            <span className="truncate"><bdi dir="auto">{meta}</bdi></span>
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1 max-[459px]:w-full max-[459px]:justify-between">
          <div role="group" aria-label="Sort leads"
            className="flex gap-0.5 rounded-[14px] border border-border bg-surface-muted p-[3px]">
            {(["score", "newest"] as LeadSort[]).map((value) => (
              <button key={value} type="button" aria-pressed={sort === value}
                onClick={() => setSort(value)}
                className={cn("relative h-[30px] rounded-[10px] px-3 text-[13px] leading-5 font-medium outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--ls-accent)]",
                  sort === value ? "text-[color:var(--ls-accent)]" : "text-muted")}>
                {sort === value && (
                  <motion.span layoutId="ls-sort-thumb" aria-hidden="true"
                    className="absolute inset-0 rounded-[10px] border border-border bg-surface dark:bg-background"
                    transition={pickTransition(reduced, motionTokens.spring.responsive)} />
                )}
                <span className="relative">{value === "score" ? "Score" : "Newest"}</span>
              </button>
            ))}
          </div>
          {(sample || onRescore) && (
            <button type="button" aria-label="Rescore leads" title="Rescore leads" onClick={rescore}
              className="grid h-8 w-[42px] shrink-0 place-items-center rounded-[13px] text-secondary outline-none transition-colors hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-[color:var(--ls-accent)]">
              <CircleDashed size={16} strokeWidth={1.6} aria-hidden="true" />
            </button>
          )}
        </div>
      </header>

      <ul className="overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={{ maxHeight: expandedId ? 720 : 324, transition: reduced ? undefined : "max-height 500ms cubic-bezier(0.22,1,0.36,1)" }}>
        <AnimatePresence initial={false}>
          {ordered.map((lead, index) => {
            const score = leadScore(lead);
            const scoring = lead.scoring || scoringIds.has(lead.id);
            const expanded = expandedId === lead.id;
            const crm = crmByLead[lead.id] ?? crms[0] ?? "hubspot";
            const pushedTo = [...new Set([...(lead.pushedTo ?? []), ...(synced[lead.id] ?? [])])];
            const pushState: PushState = pushByLead[lead.id]
              ?? (pushedTo.includes(crm) ? "done" : "idle");
            return (
              <motion.li key={lead.id} layout={reduced ? false : "position"}
                transition={pickTransition(reduced, motionTokens.spring.smooth)}
                className="border-t border-border-subtle first:border-t-0">
                <button type="button" data-ls-row aria-expanded={expanded}
                  aria-controls={`ls-panel-${lead.id}`}
                  aria-label={`${lead.name}, ${lead.title} at ${lead.company}, score ${score}, ${fitBand(score)}. ${lead.reason}`}
                  onClick={() => setExpandedId(expanded ? null : lead.id)}
                  onKeyDown={(e) => onRowKey(e, index)}
                  className={cn("grid w-full grid-cols-[20px_minmax(0,1fr)_36px_16px] items-center gap-2 px-3 py-[11px] min-[460px]:gap-3 text-start outline-none transition-colors focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[color:var(--ls-accent)] min-[460px]:ps-5 min-[460px]:pe-4",
                    expanded ? "bg-[color:var(--ls-tint)]" : "hover:bg-surface-muted/60")}>
                  <span className="grid size-5 place-items-center"><CompanyMark lead={lead} /></span>
                  <span className="grid min-w-0 gap-0.5">
                    <span className="flex h-[21px] min-w-0 items-baseline gap-2">
                      <span className="shrink-0 truncate text-[13px] leading-5 font-medium">
                        <bdi dir="ltr">{lead.name}</bdi>
                      </span>
                      <span className="hidden min-w-0 flex-1 truncate text-xs leading-5 text-muted min-[460px]:block">
                        <bdi dir="ltr">{lead.title}, {lead.company}</bdi>
                      </span>
                      <span className="ms-auto w-16 shrink-0 text-end text-xs leading-5 whitespace-nowrap max-[459px]:ms-auto">
                        {pushedTo.length > 0 ? (
                          <span className="inline-flex items-center gap-1 text-[color:var(--ls-good)]">
                            <HubSpotLogo size={14} />
                            Synced
                          </span>
                        ) : (
                          <span className="text-muted"><bdi dir="ltr">{lead.received}</bdi></span>
                        )}
                      </span>
                    </span>
                    <span className="min-w-0 truncate text-xs leading-5 text-secondary">
                      {scoring ? <ShimmerText>Scoring fit and intent</ShimmerText>
                        : <bdi dir="ltr">{lead.reason}</bdi>}
                    </span>
                  </span>
                  <ScoreRing score={score} scoring={scoring} />
                  <ChevronDown size={16} strokeWidth={1.5} aria-hidden="true"
                    className={cn("text-muted transition-transform duration-300", expanded && "rotate-180")} />
                </button>

                <AnimatePresence initial={false}>
                  {expanded && (
                    <motion.div key="panel" id={`ls-panel-${lead.id}`}
                      initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={pickTransition(reduced, motionTokens.spring.gentle)}
                      className="overflow-hidden">
                      <LeadPanel lead={lead} scoring={scoring} crms={crms} crm={crm}
                        onCrmChange={(next) => setCrmByLead((c) => ({ ...c, [lead.id]: next }))}
                        pushState={pushState} onPush={() => void push(lead, crm)} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>

      <p aria-live="polite" className="sr-only">{announce}</p>
    </section>
  );
}
