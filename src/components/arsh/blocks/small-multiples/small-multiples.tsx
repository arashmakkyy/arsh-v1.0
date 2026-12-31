import { useCallback, useMemo, useRef, useState } from "react";
import { animate, useMotionValue, useReducedMotion } from "motion/react";
import { cn } from "./cn";
import {
  formatThousands, formatThousandsTick, growthOf, sharedDomain,
  smallMultiplesDescription, smallMultiplesPeriods, smallMultiplesSeries,
  type SmallMultiplesPeriod, type SmallMultiplesScale,
  type SmallMultiplesSeries, type SmallMultiplesSort,
} from "./data";
import { Panel } from "./panel";
import { Header } from "./header";
import { Readout } from "./parts";
import { SummaryTable } from "./summary";

export interface SmallMultiplesProps {
  series?: SmallMultiplesSeries[];
  periods?: SmallMultiplesPeriod[];
  title?: string;
  description?: string;
  defaultSort?: SmallMultiplesSort;
  defaultScale?: SmallMultiplesScale;
  defaultDimFlat?: boolean;
  flatThreshold?: number;
  growthLag?: number;
  formatValue?: (value: number) => string;
  formatTick?: (value: number) => string;
  onSortChange?: (sort: SmallMultiplesSort) => void;
  onScaleChange?: (scale: SmallMultiplesScale) => void;
  onIndexChange?: (index: number | null) => void;
  className?: string;
}

const TOKENS = [
  "[--sm-accent:var(--accent)] dark:[--sm-accent:oklch(from_var(--accent)_calc(l_+_0.08)_c_h)]",
  "[--sm-accent-ink:var(--accent)] dark:[--sm-accent-ink:oklch(from_var(--accent)_calc(min(l_+_0.17,0.9))_calc(c_-_0.01)_h)]",
  "[--sm-label:color-mix(in_oklab,var(--foreground)_66%,var(--surface))]",
  "[--sm-muted:color-mix(in_oklab,var(--foreground)_56.5%,var(--surface))]",
  "[--sm-good:oklch(from_var(--success)_calc(l_+_0.02)_calc(c_+_0.045)_calc(h_-_12))]",
  "[--sm-bad:oklch(from_var(--danger)_calc(l_+_0.01)_calc(c_+_0.03)_calc(h_+_15))]",
  "[--sm-fill:0.08] dark:[--sm-fill:0.09]",
].join(" ");

export function SmallMultiples(props: SmallMultiplesProps) {
  const {
    series = smallMultiplesSeries, periods = smallMultiplesPeriods,
    title = "Revenue by region", description = smallMultiplesDescription,
    defaultSort = "latest", defaultScale = "independent", defaultDimFlat = true,
    flatThreshold = 0.05, growthLag = 12,
    formatValue = formatThousands, formatTick = formatThousandsTick,
    onSortChange, onScaleChange, onIndexChange, className,
  } = props;
  const reduced = useReducedMotion();
  const [sort, setSort] = useState<SmallMultiplesSort>(defaultSort);
  const [scale, setScale] = useState<SmallMultiplesScale>(defaultScale);
  const [dimFlat, setDimFlat] = useState(defaultDimFlat);
  const [index, setIndex] = useState<number | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const gridRef = useRef<HTMLDivElement>(null);
  const pointerAt = useRef(0);
  const indexRef = useRef<number | null>(null);

  const lastIndex = periods.length - 1;
  const activeIndex = index ?? lastIndex;
  const crosshair = useMotionValue(lastIndex);

  const totals = useMemo(
    () => periods.map((_, i) => series.reduce((sum, s) => sum + (s.values[i] ?? 0), 0)),
    [series, periods],
  );
  const shared = useMemo(() => sharedDomain(series), [series]);
  const growths = useMemo(
    () => new Map(series.map((s) => [s.id, growthOf(s.values, growthLag)])),
    [series, growthLag],
  );
  const ordered = useMemo(() => {
    const list = [...series];
    if (sort === "latest") list.sort((a, b) => (b.values[lastIndex] ?? 0) - (a.values[lastIndex] ?? 0));
    else if (sort === "growth") list.sort((a, b) => (growths.get(b.id) ?? 0) - (growths.get(a.id) ?? 0));
    else list.sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [series, sort, growths, lastIndex]);

  const comparePeriod = periods[Math.max(0, lastIndex - growthLag)];
  const total = totals[activeIndex] ?? 0;

  const moveCrosshair = useCallback(
    (next: number | null, announce = false) => {
      const wasNull = indexRef.current === null;
      indexRef.current = next;
      setIndex(next);
      onIndexChange?.(next);
      const target = next ?? lastIndex;
      if (wasNull && next !== null && !announce) crosshair.jump(target);
      animate(crosshair, target, reduced ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 38, mass: 0.9 });
      if (announce && next !== null) {
        const top = [...series].sort(
          (a, b) => (b.values[next] ?? 0) - (a.values[next] ?? 0),
        )[0];
        setAnnouncement(
          `${periods[next]?.long}. Total ${formatValue(totals[next] ?? 0)}. ` +
            (top ? `Highest: ${top.name}, ${formatValue(top.values[next] ?? 0)}.` : ""),
        );
      }
    },
    [crosshair, formatValue, lastIndex, onIndexChange, periods, reduced, series, totals],
  );

  const indexFromPointer = (clientX: number, plot: HTMLElement) => {
    const rect = plot.getBoundingClientRect();
    const gutter = (gridRef.current?.clientWidth ?? 0) < 560 ? 44 : 40;
    const chartWidth = Math.max(1, rect.width - gutter);
    const fraction = Math.min(1, Math.max(0, (clientX - rect.left) / chartWidth));
    return Math.round(fraction * lastIndex);
  };

  const changeSort = (next: SmallMultiplesSort) => {
    setSort(next);
    onSortChange?.(next);
    setAnnouncement(`Panels sorted by ${next === "latest" ? "latest value" : next}.`);
  };
  const changeScale = (next: SmallMultiplesScale) => {
    setScale(next);
    onScaleChange?.(next);
    setAnnouncement(
      next === "shared"
        ? "Shared scale: every panel starts at zero on one range."
        : "Independent scale: each panel fits its own range.",
    );
  };
  const changeDim = (next: boolean) => {
    setDimFlat(next);
    setAnnouncement(next ? "Flat trends dimmed." : "Flat trends shown at full strength.");
  };

  return (
    <section
      aria-label={title}
      className={cn(
        "@container relative overflow-hidden rounded-[24px] border border-border bg-surface text-[13px] leading-[18.85px] tracking-[-0.065px] text-foreground",
        TOKENS,
        className,
      )}
    >
      <Header
        title={title}
        description={description}
        sort={sort}
        scale={scale}
        dimFlat={dimFlat}
        onSort={changeSort}
        onScale={changeScale}
        onDim={changeDim}
      />
      <Readout
        periodLabel={periods[activeIndex]?.long ?? ""}
        stateLabel={index === null ? "Latest" : `${index + 1} of ${periods.length}`}
        totalLabel={formatValue(total)}
      />
      <div
        ref={gridRef}
        role="group"
        tabIndex={0}
        aria-label={`${title} panels`}
        aria-describedby="sm-keyboard-hint"
        className="relative outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--sm-accent)"
        onFocus={(e) => {
          if (
            e.target === e.currentTarget &&
            indexRef.current === null &&
            performance.now() - pointerAt.current > 300
          ) {
            moveCrosshair(lastIndex);
          }
        }}
        onKeyDown={(e) => {
          const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
          const step = rtl ? -1 : 1;
          const current = index ?? lastIndex;
          let next: number | null | undefined;
          if (e.key === "ArrowRight") next = Math.min(lastIndex, current + step);
          else if (e.key === "ArrowLeft") next = Math.max(0, current - step);
          else if (e.key === "PageDown") next = Math.min(lastIndex, current + 12);
          else if (e.key === "PageUp") next = Math.max(0, current - 12);
          else if (e.key === "Home") next = 0;
          else if (e.key === "End") next = lastIndex;
          else if (e.key === "Escape") next = null;
          if (next !== undefined) {
            e.preventDefault();
            moveCrosshair(next, true);
          }
        }}
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
          const plot = (e.target as HTMLElement).closest<HTMLElement>("[data-sm-plot]");
          if (plot) moveCrosshair(indexFromPointer(e.clientX, plot));
        }}
        onPointerDown={(e) => {
          pointerAt.current = performance.now();
          const plot = (e.target as HTMLElement).closest<HTMLElement>("[data-sm-plot]");
          if (plot) moveCrosshair(indexFromPointer(e.clientX, plot));
        }}
        onPointerLeave={() => moveCrosshair(null)}
      >
        <p id="sm-keyboard-hint" className="sr-only">
          Use the left and right arrow keys to move the crosshair across months in every panel at
          once. Home and End jump to the first and latest month, Escape clears it.
        </p>
        <ul className="m-0 grid list-none grid-cols-1 p-0 [margin-inline-end:-1px] @min-[560px]:grid-cols-2 @min-[640px]:grid-cols-4">
          {ordered.map((item) => {
            const growth = growths.get(item.id) ?? 0;
            const flat = Math.abs(growth) < flatThreshold;
            return (
              <Panel
                key={item.id}
                series={item}
                totals={totals}
                scale={scale}
                shared={shared}
                dimmed={dimFlat && flat}
                growth={growth}
                flat={flat}
                compareLabel={comparePeriod?.short ?? ""}
                crosshair={crosshair}
                crosshairActive={index !== null}
                displayValue={item.values[activeIndex] ?? 0}
                formatValue={formatValue}
                formatTick={formatTick}
              />
            );
          })}
        </ul>
      </div>
      <SummaryTable
        title={title}
        periodLabel={periods[activeIndex]?.long ?? ""}
        sort={sort}
        compareLabel={comparePeriod?.short ?? ""}
        ordered={ordered}
        growths={growths}
        flatThreshold={flatThreshold}
        activeIndex={activeIndex}
        formatValue={formatValue}
      />
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </section>
  );
}
