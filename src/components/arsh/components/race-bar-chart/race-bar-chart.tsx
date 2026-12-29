import { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { LABEL_GAP, LABEL_W, ROW_H, defaultFormat, fill, ranksOf, valuesAt } from "./math";
import { Legend, Row, SrTable, Timeline, Tooltip } from "./parts";
import { DEFAULT_LABELS, type RaceBarChartProps } from "./types";
import { useRace, type Layout, type RowEls } from "./use-race";
export function RaceBarChart(props: RaceBarChartProps) {
  const { items, frames, label, groups = [], bars = 8, highlight } = props;
  const labels = { ...DEFAULT_LABELS, ...props.labels };
  const format = props.formatValue ?? defaultFormat;
  const formatTick = props.formatTick ?? format;
  const layout = useRef<Layout>({ width: 0, compact: false });
  const [width, setWidth] = useState(0);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [tip, setTip] = useState<{ x: number; y: number; flip: boolean } | null>(null);
  const [announce, setAnnounce] = useState("");
  const plotRef = useRef<HTMLDivElement | null>(null);
  const keysId = useId();
  const race = useRace(props, layout);
  const { periodIdx, playing, atEnd, ticks, reduced } = race;
  const last = Math.max(0, frames.length - 1);
  const compact = width > 0 && width < 400;
  const labelOffset = compact ? 0 : LABEL_W + LABEL_GAP;
  useEffect(() => {
    const plot = plotRef.current;
    if (!plot) return;
    const ro = new ResizeObserver(() => {
      const w = plot.clientWidth;
      layout.current = { width: w, compact: w < 400 };
      setWidth(w);
      race.paint();
    });
    ro.observe(plot);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const groupIndex = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of items) {
      const idx = item.group ? groups.findIndex((g) => g.id === item.group) : -1;
      map.set(item.id, idx >= 0 ? idx : 0);
    }
    return map;
  }, [items, groups]);
  const period = frames[periodIdx]?.period ?? "";
  const leader = useMemo(() => {
    const values = valuesAt(items, frames, periodIdx);
    const ranks = ranksOf(items, values);
    const top = items.find((item) => ranks.get(item.id) === 0);
    return top ? { item: top, value: values.get(top.id) ?? 0 } : null;
  }, [items, frames, periodIdx]);
  useEffect(() => {
    if (!leader) return;
    setAnnounce(
      fill(labels.leads, { period, name: leader.item.label, value: format(leader.value) }),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [periodIdx]);
  const register = (id: string, els: Partial<RowEls>) => {
    const prev = race.rowsRef.current.get(id) ?? { row: null, bar: null, value: null, label: null };
    race.rowsRef.current.set(id, { ...prev, ...els }); };
  const active = useMemo(() => {
    if (!activeId) return null;
    const item = items.find((entry) => entry.id === activeId);
    if (!item) return null;
    const values = valuesAt(items, frames, race.drawn.current);
    const ranks = ranksOf(items, values);
    const value = values.get(item.id) ?? 0;
    const total = [...values.values()].reduce((sum, v) => sum + v, 0);
    const prev = periodIdx > 0 ? frames[periodIdx - 1]?.values[item.id] ?? 0 : null;
    const lines = [
      `${fill(labels.rankOf, { rank: String((ranks.get(item.id) ?? 0) + 1), count: String(items.length) })}, ${fill(labels.ofTotal, { percent: total > 0 ? `${((value / total) * 100).toFixed(1)}%` : "0%" })}`,
    ];
    if (prev !== null && prev > 0) {
      const delta = ((value - prev) / prev) * 100;
      lines.push(
        fill(labels.vsPeriod, {
          delta: `${delta >= 0 ? "+" : ""}${delta.toFixed(1)}%`,
          period: frames[periodIdx - 1]?.period ?? "",
        }),
      );
    }
    return { item, value, rank: ranks.get(item.id) ?? 0, lines };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeId, items, frames, periodIdx]);
  const readRank = (rank: number) => {
    const values = valuesAt(items, frames, race.drawn.current);
    const ranks = ranksOf(items, values);
    const item = items.find((entry) => ranks.get(entry.id) === rank);
    if (!item) return;
    setActiveId(item.id);
    setAnnounce(fill(labels.reading, { name: item.label, rank: String(rank + 1), value: format(values.get(item.id) ?? 0) }));
    const max = Math.max(1e-9, ...values.values());
    const plotW = Math.max(width - labelOffset, 1);
    const barEnd = labelOffset + ((values.get(item.id) ?? 0) / max) * Math.max(plotW - 64, 1);
    setTip({ x: barEnd, y: 26 + rank * ROW_H, flip: barEnd > width * 0.62 });
  };
  const onPlotPointer = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const y = event.clientY - rect.top - 26;
    const rank = Math.floor(y / ROW_H);
    if (rank < 0 || rank >= bars) {
      setActiveId(null);
      setTip(null);
      return;
    }
    const values = valuesAt(items, frames, race.drawn.current);
    const ranks = ranksOf(items, values);
    const item = items.find((entry) => ranks.get(entry.id) === rank);
    if (!item) return;
    setActiveId(item.id);
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const x = rtl ? rect.right - event.clientX : event.clientX - rect.left;
    setTip({ x, y: event.clientY - rect.top + 8, flip: x > width * 0.62 });
  };
  const onKeyDown = (event: React.KeyboardEvent) => {
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const currentRank = active?.rank ?? -1;
    switch (event.key) {
      case " ":
      case "Enter":
        race.toggle();
        break;
      case "ArrowRight":
        race.seek(periodIdx + (rtl ? -1 : 1));
        break;
      case "ArrowLeft":
        race.seek(periodIdx + (rtl ? 1 : -1));
        break;
      case "ArrowDown":
        readRank(Math.min(currentRank + 1, bars - 1, items.length - 1));
        break;
      case "ArrowUp":
        readRank(Math.max(currentRank - 1, 0));
        break;
      case "Home":
        race.seek(0);
        break;
      case "End":
        race.seek(last);
        break;
      case "Escape":
        setActiveId(null);
        setTip(null);
        break;
      default:
        return;
    }
    event.preventDefault();
  };
  return (
    <figure
      ref={(el) => { race.rootRef.current = el; }}
      className={`@container relative m-0 text-foreground ${props.className ?? ""}`}
      aria-label={label}
    >
      <div className="flex h-[19px] items-baseline justify-between gap-4">
        <span className="relative inline-block overflow-hidden pb-[1.12px] font-display text-sm font-medium leading-[15px]">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={period}
              initial={reduced ? { opacity: 0 } : { y: 10, opacity: 0, filter: "blur(4px)" }}
              animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
              exit={reduced ? { opacity: 0 } : { y: -10, opacity: 0, filter: "blur(4px)" }}
              transition={pickTransition(reduced, motionTokens.spring.responsive)}
              className="inline-block"
            >
              <bdi>{period}</bdi>
            </motion.span>
          </AnimatePresence>
        </span>
        <span className="text-[13px] leading-[1.45] tabular-nums text-muted">
          <bdi dir="ltr">
            {labels.total.split("{value}")[0]}
            <span ref={race.totalRef} />
            {labels.total.split("{value}")[1] ?? ""}
          </bdi>
        </span>
      </div>
      <div
        ref={plotRef}
        role="group"
        tabIndex={0}
        aria-label={label}
        aria-describedby={keysId}
        className="relative mt-3 rounded-[13px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        style={{ height: 26 + bars * ROW_H + 4 }}
        onKeyDown={onKeyDown}
        onPointerMove={onPlotPointer}
        onPointerLeave={() => { setActiveId(null); setTip(null); }}
      >
        <span id={keysId} className="sr-only">{labels.keys}</span>
        <div className="absolute inset-x-0 top-0" style={{ height: 26 + bars * ROW_H }} aria-hidden="true">
          {ticks.map((tick) => (
            <div
              key={tick}
              ref={(el) => {
                if (el) race.ticksRef.current.set(tick, el);
                else race.ticksRef.current.delete(tick);
              }}
              className="absolute start-0 top-0 h-full w-px bg-[color-mix(in_oklab,var(--foreground)_4%,var(--surface))] will-change-transform"
            >
              <span className="absolute -top-0 start-0 -translate-x-1/2 pt-1 text-xs leading-[1.45] tabular-nums text-muted rtl:translate-x-1/2">
                <bdi dir="ltr">{formatTick(tick)}</bdi>
              </span>
            </div>
          ))}
          <div
            className="absolute top-[26px] w-px bg-[color-mix(in_oklab,var(--foreground)_14%,var(--surface))]"
            style={{ insetInlineStart: labelOffset, height: bars * ROW_H }}
          />
        </div>
        <div className="absolute inset-x-0 top-[26px]">
          {items.map((item) => (
            <Row
              key={item.id}
              item={item}
              groupIndex={groupIndex.get(item.id) ?? 0}
              highlight={item.id === highlight}
              active={item.id === activeId}
              dimmed={activeId !== null && item.id !== activeId}
              register={register}
            />
          ))}
        </div>
        {active && tip ? <Tooltip name={active.item.label} value={format(active.value)} lines={active.lines} {...tip} /> : null}
      </div>
      <Legend groups={groups} />
      <Timeline
        frames={frames}
        periodIdx={periodIdx}
        playing={playing}
        atEnd={atEnd}
        label={label}
        labels={labels}
        thumbRef={race.thumbRef}
        progressRef={race.progressRef}
        onToggle={race.toggle}
        onScrub={race.scrub}
        onSeek={(index) => race.seek(index)}
      />
      <p className="sr-only" role="status" aria-live="polite">{announce}</p>
      <SrTable items={items} frames={frames} label={label} itemLabel={labels.item} format={format} />
    </figure>
  );
}
export default RaceBarChart;
