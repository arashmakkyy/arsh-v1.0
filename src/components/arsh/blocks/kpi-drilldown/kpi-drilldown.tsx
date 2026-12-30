import { GitCompareArrows } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { breakdownDimensions, kpis as defaultKpis } from "./data";
import { KpiDetail } from "./detail";
import { formatChange, formatValue, RANGES, windows } from "./geometry";
import { motionTokens, pickTransition } from "./motion";
import { ChangeBadge, Rolling, Segmented, Sparkline } from "./parts";
import type { KpiDrilldownProps, KpiRange } from "./types";

export function KpiDrilldown({
  kpis = defaultKpis,
  dimensions = breakdownDimensions,
  end = new Date().toISOString().slice(0, 10),
  defaultRange = "30",
  selected,
  onSelectedChange,
  title = "Overview",
  className = "",
}: KpiDrilldownProps) {
  const reduced = useReducedMotion();
  const [range, setRange] = useState<KpiRange>(defaultRange);
  const [compare, setCompare] = useState(true);
  const [internalSelected, setInternalSelected] = useState<string | null>(null);
  const [panelH, setPanelH] = useState(0);
  const cardRefs = useRef(new Map<string, HTMLButtonElement>());
  const gridRef = useRef<HTMLUListElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const openId = selected !== undefined ? selected : internalSelected;
  const openKpi = kpis.find((k) => k.id === openId) ?? null;
  const days = RANGES.find((r) => r.value === range)?.days ?? 30;

  const setOpen = (id: string | null) => {
    if (selected === undefined) setInternalSelected(id);
    onSelectedChange?.(id);
    if (id === null && openId) {
      requestAnimationFrame(() => cardRefs.current.get(openId)?.focus());
    }
  };

  useEffect(() => {
    if (!openKpi) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openKpi?.id]);

  useEffect(() => {
    const grid = gridRef.current;
    if (grid) grid.inert = Boolean(openKpi);
  }, [openKpi]);

  useEffect(() => {
    const el = contentRef.current;
    if (!el || !openKpi) return;
    const measure = () =>
      setPanelH((prev) => {
        const next = (el.firstElementChild as HTMLElement | null)?.offsetHeight ?? 0;
        return Math.abs(next - prev) > 1 ? next : prev;
      });
    const ro = new ResizeObserver(measure);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    measure();
    return () => ro.disconnect();
  }, [openKpi?.id, range, compare]);

  const spring = pickTransition(reduced, motionTokens.spring.gentle);

  return (
    <div
      className={`@container overflow-hidden rounded-[24px] border border-border bg-surface text-[13px] leading-[18.85px] tracking-[-0.065px] text-foreground [--kd-accent:var(--accent)] [--kd-good:var(--success)] [--kd-bad:var(--danger)] [--kd-label:color-mix(in_oklab,var(--foreground)_72%,var(--surface))] [--kd-muted:color-mix(in_oklab,var(--foreground)_60%,var(--surface))] dark:[--kd-accent:oklch(from_var(--accent)_calc(min(l_+_0.08,0.82))_c_h)] dark:[--kd-label:color-mix(in_oklab,var(--foreground)_78%,var(--surface))] dark:[--kd-muted:color-mix(in_oklab,var(--foreground)_80%,var(--surface))] ${className}`}
    >
      <header className="flex flex-wrap items-center gap-x-4 gap-y-[11px] border-b border-border-subtle px-4 py-3 @min-[520px]:gap-y-2.5">
        <h2 className="min-w-0 flex-1 truncate font-[family-name:var(--font-display)] text-[15px] leading-[16.5px] font-medium tracking-[-0.075px]">
          {title}
        </h2>
        <div className="flex items-center gap-2 max-[519px]:contents">
          <button
            type="button"
            aria-pressed={compare}
            onClick={() => setCompare((c) => !c)}
            className={`inline-flex h-8 shrink-0 items-center gap-2 rounded-[13px] border px-3 text-[13px] font-medium tracking-normal transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--kd-accent) ${
              compare
                ? "border-[color-mix(in_oklab,var(--kd-accent)_40%,var(--surface))] bg-[color-mix(in_oklab,var(--kd-accent)_8%,var(--surface))] text-(--kd-accent)"
                : "border-[color-mix(in_oklab,var(--foreground)_18%,var(--surface))] bg-[color-mix(in_oklab,var(--foreground)_6%,var(--surface))] text-foreground hover:bg-surface-muted"
            }`}
          >
            <GitCompareArrows size={14} strokeWidth={1.5} aria-hidden="true" />
            Compare
          </button>
          <Segmented
            options={RANGES}
            value={range}
            onChange={(v) => setRange(v as KpiRange)}
            ariaLabel="Date range"
            layoutId="kpi-drilldown-range"
            className="max-[519px]:order-3 max-[519px]:w-full"
          />
        </div>
      </header>

      <div
        className="relative p-3 @min-[520px]:p-4"
        style={openKpi && panelH ? { minHeight: panelH + 18 } : undefined}
      >
        <ul
          ref={gridRef}
          aria-hidden={openKpi ? true : undefined}
          className="grid grid-cols-1 gap-2.5 @min-[520px]:grid-cols-2 @min-[520px]:gap-3 @min-[761px]:grid-cols-3"
        >
          {kpis.map((kpi) => {
            const win = windows(kpi, days);
            return (
              <li key={kpi.id}>
                <motion.button
                  ref={(el) => {
                    if (el) cardRefs.current.set(kpi.id, el);
                  }}
                  type="button"
                  layoutId={reduced ? undefined : `kpi-card-${kpi.id}`}
                  transition={spring}
                  aria-label={`${kpi.label}, ${formatValue(kpi, win.value)}, ${formatChange(kpi, win.change)} versus the previous ${days} days. Open details`}
                  onClick={() => setOpen(kpi.id)}
                  className="flex w-full flex-col gap-1.5 rounded-[14px] border border-border bg-surface p-4 text-start transition-colors hover:border-border-strong focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--kd-accent)"
                >
                  <span className="flex h-5 items-center gap-2">
                    <span className="truncate text-[13px] leading-5 text-(--kd-label)">
                      {kpi.label}
                    </span>
                  </span>
                  <span className="flex h-[22px] flex-wrap items-center gap-x-2.5 gap-y-1">
                    <span className="font-[family-name:var(--font-display)] text-[20px] leading-[22px] font-medium tracking-[-0.6px]">
                      <Rolling text={formatValue(kpi, win.value)} slotClass="w-[0.565em]" />
                    </span>
                    <ChangeBadge kpi={kpi} change={win.change} />
                  </span>
                  <Sparkline values={win.current} />
                </motion.button>
              </li>
            );
          })}
        </ul>

        <AnimatePresence>
          {openKpi && (
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={pickTransition(reduced, { duration: 0.18 })}
                className="absolute inset-0 rounded-b-[16px] bg-[color-mix(in_oklab,var(--surface)_70%,transparent)]"
              >
                <motion.section
                  layoutId={reduced ? undefined : `kpi-card-${openKpi.id}`}
                  transition={spring}
                  aria-label={`${openKpi.label} details`}
                  style={panelH ? { height: `min(${panelH + 2}px, calc(100% - 16px))` } : undefined}
                  className="absolute inset-x-2 top-2 overflow-hidden rounded-[14px] border border-border bg-surface shadow-[0_16px_36px_-10px_oklch(0%_0_0/0.16),0_2px_6px_-2px_oklch(0%_0_0/0.05)]"
                >
                  <div ref={contentRef} className="h-full overflow-y-auto">
                    <KpiDetail
                      kpi={openKpi}
                      win={windows(openKpi, days)}
                      days={days}
                      end={end}
                      compare={compare}
                      dimensions={dimensions}
                      onClose={() => setOpen(null)}
                    />
                  </div>
                </motion.section>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
