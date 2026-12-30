import { ChevronDown, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Chart, type Hover } from "./chart";
import { fmt, journeySegments, nodeById, pct1 } from "./data";
import { motionTokens, pickTransition } from "./motion";
import { FlowTable, Groups, Rolling, TableGlyph, panelGroups } from "./parts";
import type { JourneyFlowProps, JourneyNodeId, JourneySegmentId } from "./types";

export function JourneyFlow({ className = "" }: JourneyFlowProps) {
  const reduced = useReducedMotion();
  const rootRef = useRef<HTMLElement>(null);
  const [rootW, setRootW] = useState(650);
  const [rtl, setRtl] = useState(false);
  const [segId, setSegId] = useState<JourneySegmentId>("all");
  const [selected, setSelected] = useState<JourneyNodeId | null>(null);
  const [hover, setHover] = useState<Hover | null>(null);
  const [focusIdx, setFocusIdx] = useState(0);
  const [tableOpen, setTableOpen] = useState(false);
  const seg = journeySegments.find((s) => s.id === segId)!;
  const narrow = rootW < 480;
  const compact = rootW < 560;
  const wide = rootW >= 860;
  const chartW = Math.max(240, (wide ? rootW - 280 : rootW) - (compact ? 32 : 40));

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      setRootW(el.clientWidth);
      setRtl(getComputedStyle(el).direction === "rtl");
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const selNode = selected ? nodeById(selected) : null;
  const panelTitle = selNode ? selNode.name : seg.label;
  const panelNote = selNode
    ? selNode.description.replace(/\.$/, "")
    : "Select a step to trace visits.";
  const bigCount = selNode ? seg.counts[selNode.id] : seg.counts.paid;
  const bigShare = pct1(bigCount, seg.counts.visited);
  const swap = pickTransition(reduced, { duration: 0.22, ease: motionTokens.ease.standard });

  const segKey = (e: React.KeyboardEvent, i: number) => {
    const dir = e.key === "ArrowRight" ? (rtl ? -1 : 1) : e.key === "ArrowLeft" ? (rtl ? 1 : -1) : 0;
    if (!dir) return;
    e.preventDefault();
    const next = (i + dir + journeySegments.length) % journeySegments.length;
    setSegId(journeySegments[next]!.id);
    (e.currentTarget.parentElement?.children[next] as HTMLElement | undefined)?.focus();
  };

  return (
    <section ref={rootRef}
      className={`@container overflow-hidden rounded-[24px] border border-border bg-surface text-foreground [--jf-accent:var(--accent)] [--jf-node:var(--accent-strong)] dark:[--jf-node:oklch(from_var(--accent)_calc(l_+_0.11)_c_h)] ${className}`}>
      <header className={`flex flex-wrap items-center gap-x-6 gap-y-3 ${compact ? "px-3 py-4" : "px-5 py-4"}`}>
        <div className="min-w-0 flex-1">
          <h2 className="font-[family-name:var(--font-display)] text-[15px] leading-[16.5px] font-medium tracking-[-0.45px]">
            <bdi dir="ltr">Journeys to a paid plan</bdi>
          </h2>
          <p className="mt-0.5 text-[12px] leading-[17.4px] text-secondary">
            <span dir="ltr" className="inline-block">
              <Rolling text={fmt(seg.counts.visited)} className="text-foreground" /> visits in August
            </span>
          </p>
        </div>
        <div role="radiogroup" aria-label="Channel"
          className={`flex rounded-[14px] border border-border bg-surface-muted p-[2px] ${compact ? "w-full" : ""}`}>
          {journeySegments.map((s, i) => {
            const active = s.id === segId;
            return (
              <button key={s.id} type="button" role="radio" aria-checked={active}
                tabIndex={active ? 0 : -1}
                onClick={() => setSegId(s.id)}
                onKeyDown={(e) => segKey(e, i)}
                className={`relative h-7 cursor-pointer rounded-[11px] px-[10.4px] text-[12px] leading-none font-medium whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-(--jf-accent) ${compact ? "flex-1" : ""} ${active ? "text-(--jf-accent)" : "text-secondary"}`}>
                {active && (
                  <motion.span layoutId="journey-segment-thumb"
                    className="absolute inset-0 rounded-[11px] bg-surface shadow-resting"
                    transition={pickTransition(reduced, motionTokens.spring.responsive)} />
                )}
                <span className="relative"><bdi dir="ltr">{s.label}</bdi></span>
              </button>
            );
          })}
        </div>
      </header>
      <p className="sr-only" aria-live="polite">
        {seg.label}: {fmt(seg.counts.visited)} visits and {fmt(seg.counts.paid)} paid plans.
      </p>
      <div className={`flex border-t border-border ${wide ? "flex-row" : "flex-col"}`}>
        <div className={`min-w-0 flex-1 ${compact ? "px-4 pt-4 pb-3" : "px-5 pt-5 pb-4"}`}>
          <Chart seg={seg} width={chartW} narrow={narrow} rtl={rtl} selected={selected}
            hover={hover} focusIdx={focusIdx} onHover={setHover}
            onSelect={setSelected} onFocusIdx={setFocusIdx} />
        </div>
        <aside aria-label="Step breakdown"
          className={`${wide ? "w-[280px] shrink-0 border-s" : "border-t"} border-border ${compact ? "p-4" : "px-5 pt-4 pb-5"}`}>
          <div className={`flex items-center gap-3 ${selected ? "h-8" : "h-7"}`}>
            <h3 className="min-w-0 flex-1 truncate font-[family-name:var(--font-display)] text-[13px] leading-[14.3px] font-medium tracking-[-0.39px]">
              <bdi dir="ltr">{panelTitle}</bdi>
            </h3>
            {selected && (
              <button type="button" onClick={() => setSelected(null)}
                className="-me-3 flex h-8 cursor-pointer items-center gap-1.5 rounded-[13px] px-3 text-[13px] leading-[18.85px] font-medium outline-none hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-(--jf-accent)">
                <X size={16} strokeWidth={1.5} aria-hidden="true" />
                Clear
              </button>
            )}
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={`${segId}-${selected ?? "none"}`}
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={swap}>
              <p className="mt-0.5 h-[33.6px] text-[12px] leading-[17.4px] text-secondary">
                <bdi dir="ltr">{panelNote}</bdi>
              </p>
              <p className="mt-3 text-[20px] leading-[22px] font-medium">
                <Rolling text={fmt(bigCount)} />
              </p>
              <p className="mt-1 flex items-baseline text-[12px] leading-[17.4px] text-secondary">
                <span dir="ltr" className="inline-flex items-baseline gap-[3.6px]">
                  <Rolling text={bigShare} />
                  <span>{selNode ? "of visitors" : "of visitors started a paid plan"}</span>
                </span>
              </p>
              <Groups groups={panelGroups(seg, selected)} narrow={compact && !wide} />
            </motion.div>
          </AnimatePresence>
        </aside>
      </div>
      <div className={`border-t border-border py-3 ${compact ? "px-4" : "px-5"}`}>
        <button type="button" aria-expanded={tableOpen} onClick={() => setTableOpen((v) => !v)}
          className="flex h-8 cursor-pointer items-center gap-2 rounded-[13px] border border-border bg-surface px-3 text-[13px] leading-[18.85px] font-medium outline-none hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-(--jf-accent)">
          <TableGlyph />
          <bdi dir="ltr">Flow table</bdi>
          <ChevronDown size={16} strokeWidth={1.5} aria-hidden="true"
            className={`transition-transform duration-200 ${tableOpen ? "rotate-180" : ""}`} />
        </button>
      </div>
      <AnimatePresence initial={false}>
        {tableOpen && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }} transition={swap} className="overflow-hidden">
            <div className="pb-5">
              <FlowTable seg={seg} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
