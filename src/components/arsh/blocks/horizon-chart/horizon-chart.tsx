import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { horizonDays, horizonDescription, horizonMonthTicks, horizonSeries } from "./data";
import { areaPath, defaultFormat, layerAlpha } from "./geometry";
import { Legend, Segmented, SummaryTable } from "./parts";
import { HorizonAxis, HorizonRow } from "./rows";
import type { HorizonBands, HorizonChartProps, HorizonSort } from "./types";

/* Accent-relative side colors: accent hue above, its complement below. A
   near-neutral accent falls back to blue above and amber below; dark lifts
   lightness so both sides stay readable on dark surfaces. */
const ABOVE = "[--hc-above:oklch(from_var(--accent)_calc(l*sign(max(c_-_.02,0))+.58*(1-sign(max(c_-_.02,0))))_calc(c*sign(max(c_-_.02,0))+.15*(1-sign(max(c_-_.02,0))))_calc(h*sign(max(c_-_.02,0))+250*(1-sign(max(c_-_.02,0)))))]";
const BELOW = "[--hc-below:oklch(from_var(--accent)_clamp(.45,calc(l*sign(max(c_-_.02,0))+.58*(1-sign(max(c_-_.02,0)))+.14),.76)_.18_calc(h*sign(max(c_-_.02,0))+250*(1-sign(max(c_-_.02,0)))+184))]";
const ABOVE_DARK = "dark:[--hc-above:oklch(from_var(--accent)_calc(l*sign(max(c_-_.02,0))+.73*(1-sign(max(c_-_.02,0))))_calc(c*sign(max(c_-_.02,0))+.15*(1-sign(max(c_-_.02,0))))_calc(h*sign(max(c_-_.02,0))+250*(1-sign(max(c_-_.02,0)))))]";
const BELOW_DARK = "dark:[--hc-below:oklch(from_var(--accent)_clamp(.485,calc(l*sign(max(c_-_.02,0))+.73*(1-sign(max(c_-_.02,0)))+.02),.665)_.21_calc(h*sign(max(c_-_.02,0))+250*(1-sign(max(c_-_.02,0)))+175))]";
const VARS = "[--hc-gap:20px] [--hc-name:132px] [--hc-pad:24px] [--hc-value:60px] @max-[559px]:[--hc-gap:10px] @max-[559px]:[--hc-name:84px] @max-[559px]:[--hc-pad:16px] @max-[559px]:[--hc-value:44px]";

export function HorizonChart({
  series = horizonSeries, days = horizonDays, ticks = horizonMonthTicks,
  title = "Sessions against baseline", description = horizonDescription,
  baselineLabel = "spring average", defaultSort = "peak", defaultBands = 3,
  extent: extentProp, formatValue = defaultFormat,
  onSortChange, onBandsChange, onDayChange, className = "",
}: HorizonChartProps) {
  const reduce = useReducedMotion();
  const [sort, setSort] = useState<HorizonSort>(defaultSort);
  const [bands, setBands] = useState<HorizonBands>(defaultBands);
  const [day, setDayState] = useState<number | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const rootRef = useRef<HTMLElement>(null);
  const bandsValue = useRef<number>(defaultBands);
  const lastIndex = Math.max(days.length - 1, 0);
  const effectiveDay = day ?? lastIndex;

  const extent = useMemo(() => {
    if (extentProp) return extentProp;
    const largest = Math.max(0, ...series.flatMap((row) => row.values.map(Math.abs)));
    return Math.max(12, Math.ceil(largest / 12) * 12);
  }, [series, extentProp]);

  const ordered = useMemo(() => {
    const rows = [...series];
    if (sort === "name") rows.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === "peak")
      rows.sort((a, b) => Math.max(...b.values.map(Math.abs)) - Math.max(...a.values.map(Math.abs)));
    if (sort === "latest") rows.sort((a, b) => (b.values.at(-1) ?? 0) - (a.values.at(-1) ?? 0));
    return rows;
  }, [series, sort]);

  const paths = useMemo(
    () => new Map(series.map((row) => [row.id, {
      below: areaPath(row.values, extent, -1),
      above: areaPath(row.values, extent, 1),
    }])),
    [series, extent],
  );

  const cross = useMotionValue(100);
  const crossSpring = useSpring(cross, { stiffness: 800, damping: 57, mass: 1 });
  const crossTransform = useTransform(crossSpring, (value) => `translateX(${value}%)`);

  const announceDay = (index: number) => {
    const ranked = [...series].sort((a, b) => (b.values[index] ?? 0) - (a.values[index] ?? 0));
    const highest = ranked[0];
    const lowest = ranked.at(-1);
    if (!highest || !lowest) return;
    setAnnouncement(
      `${days[index]?.long}. Highest ${highest.name} ${formatValue(highest.values[index] ?? 0)}, ` +
        `lowest ${lowest.name} ${formatValue(lowest.values[index] ?? 0)}.`,
    );
  };

  const setDay = (index: number | null, announce = false) => {
    if (index === day) return;
    if (index !== null) {
      const percent = lastIndex === 0 ? 0 : (index / lastIndex) * 100;
      if (day === null || reduce) {
        cross.jump(percent);
        crossSpring.jump(percent);
      } else cross.set(percent);
      if (announce) announceDay(index);
    }
    setDayState(index);
    onDayChange?.(index);
  };
  /* One spring drives --bands/--alpha on the root; every layer folds together. */
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const apply = (value: number) => {
      bandsValue.current = value;
      root.style.setProperty("--bands", String(value));
      root.style.setProperty("--alpha", String(layerAlpha(value)));
    };
    if (reduce) {
      apply(bands);
      return;
    }
    const controls = animate(bandsValue.current, bands, {
      type: "spring", stiffness: 270, damping: 33, mass: 1, onUpdate: apply,
    });
    return () => controls.stop();
  }, [bands, reduce]);
  const changeSort = (next: HorizonSort) => {
    setSort(next);
    onSortChange?.(next);
    setAnnouncement(next === "name" ? "Sorted by name." : next === "peak" ? "Sorted by peak swing." : "Sorted by latest value.");
  };
  const changeBands = (next: HorizonBands) => {
    setBands(next);
    onBandsChange?.(next);
    setAnnouncement(next === 1 ? "One band." : `${next} bands.`);
  };
  const pointerDay = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const fraction = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    setDay(Math.round(fraction * lastIndex));
  };
  const chartKeys = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 7 : 1;
    let next: number;
    if (event.key === "ArrowRight") next = Math.min(lastIndex, effectiveDay + step);
    else if (event.key === "ArrowLeft") next = Math.max(0, effectiveDay - step);
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = lastIndex;
    else if (event.key === "Escape") {
      event.preventDefault();
      setDay(null);
      setAnnouncement("Crosshair cleared. Showing the latest day.");
      return;
    } else return;
    event.preventDefault();
    if (next === effectiveDay && day !== null) announceDay(next);
    else setDay(next, true);
  };
  const rootStyle = { "--bands": defaultBands, "--alpha": layerAlpha(defaultBands) } as CSSProperties;
  return (
    <section
      ref={rootRef}
      style={rootStyle}
      className={`@container relative w-full overflow-hidden rounded-[20px] border border-border bg-surface text-[13px] leading-[18.2px] tracking-[-0.13px] text-foreground ${ABOVE} ${BELOW} ${ABOVE_DARK} ${BELOW_DARK} ${className}`}
    >
      <div className={VARS}>
        <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4 px-[var(--hc-pad)] pt-5 @max-[559px]:pt-4">
          <div className="min-w-0 flex-1 basis-[200px]">
            <h2 className="font-[family-name:var(--font-display)] text-[15px] leading-[16.5px] font-medium tracking-[-0.45px]">
              <bdi dir="ltr">{title}</bdi>
            </h2>
            {description && (
              <p className="mt-[2px] text-[12px] leading-[16.8px] text-muted">
                <bdi dir="ltr">{description}</bdi>
              </p>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Segmented
              label="Sort" ariaLabel="Sort rows" value={sort} onChange={changeSort}
              options={[
                { value: "name", label: "Name" },
                { value: "peak", label: "Peak" },
                { value: "latest", label: "Latest" },
              ]}
            />
            <Segmented
              label="Bands" ariaLabel="Band count" value={bands} onChange={changeBands}
              options={[1, 2, 3, 4].map((value) => ({ value: value as HorizonBands, label: String(value) }))}
            />
          </div>
        </header>
        <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-3 border-b border-border-subtle px-[var(--hc-pad)] pt-5 pb-4 @max-[559px]:pt-4 @max-[559px]:pb-[14px]">
          <div className="flex flex-col">
            <span className="text-[17px] leading-[23.8px] font-medium @max-[559px]:text-[15px] @max-[559px]:leading-[21px]">
              <bdi dir="ltr">{days[effectiveDay]?.long}</bdi>
            </span>
            <span className="text-[12px] leading-[16.8px] text-muted">
              {day === null ? "Latest day" : "Selected day"}
            </span>
          </div>
          <Legend bands={bands} extent={extent} baselineLabel={baselineLabel} formatValue={formatValue} />
        </div>
        <div
          role="group" tabIndex={0} aria-label={`${title}. ${series.length} rows`}
          onKeyDown={chartKeys}
          onFocus={(event) => { if (day === null && event.currentTarget.matches(":focus-visible")) setDay(lastIndex); }}
          className="pt-2 pb-4 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent"
        >
          <div className="relative">
            <ol>
              {ordered.map((row) => (
                <HorizonRow
                  key={row.id} row={row}
                  below={paths.get(row.id)?.below ?? ""} above={paths.get(row.id)?.above ?? ""}
                  lastIndex={lastIndex} reduce={reduce}
                  valueLabel={formatValue(row.values[effectiveDay] ?? 0)}
                />
              ))}
            </ol>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0"
              style={{
                insetInlineStart: "calc(var(--hc-pad) + var(--hc-name) + var(--hc-gap))",
                insetInlineEnd: "calc(var(--hc-pad) + var(--hc-value) + var(--hc-gap))",
              }}
            >
              <motion.div
                animate={{ opacity: day === null ? 0 : 1 }}
                transition={{ duration: reduce ? 0 : 0.15 }}
                className="absolute inset-x-0 -top-[6px] -bottom-[6px]"
              >
                <motion.span style={{ transform: crossTransform }} className="absolute inset-0 block">
                  <span className="absolute top-0 bottom-0 -start-[0.5px] w-px bg-foreground opacity-55" />
                </motion.span>
              </motion.div>
              <div
                className="pointer-events-auto absolute inset-0 cursor-crosshair touch-pan-y"
                onPointerDown={(event) => {
                  event.currentTarget.setPointerCapture(event.pointerId);
                  pointerDay(event);
                }}
                onPointerMove={(event) => {
                  if (event.pointerType === "mouse" || event.buttons > 0) pointerDay(event);
                }}
                onPointerLeave={(event) => {
                  if (event.pointerType === "mouse" && event.buttons === 0) setDay(null);
                }}
              />
            </div>
          </div>
          <HorizonAxis ticks={ticks} lastIndex={lastIndex} />
          <p className="sr-only">
            Use the left and right arrow keys to move the crosshair by one day, Shift with an
            arrow for one week, Home and End for the first and last day, and Escape to clear it.
          </p>
        </div>
        <SummaryTable
          title={title} baselineLabel={baselineLabel} rows={ordered}
          dayShort={(index) => days[index]?.short ?? ""} formatValue={formatValue}
        />
        <p role="status" aria-live="polite" className="sr-only">{announcement}</p>
      </div>
    </section>
  );
}