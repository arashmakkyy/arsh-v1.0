import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { categoryColor, layoutBeeswarm, type Layout } from "./beeswarm-math";
import { HiddenTable, Legend, Tooltip } from "./beeswarm-parts";
import { useBeeswarmInteractions, useDotSprings } from "./use-beeswarm";
import { DEFAULT_LABELS, type BeeswarmDatum, type BeeswarmProps } from "./types";

export type { BeeswarmCategory, BeeswarmDatum, BeeswarmLabels, BeeswarmMetric, BeeswarmProps } from "./types";

export function Beeswarm(props: BeeswarmProps) {
  const { data, metrics, categories, label, height = 340, emptyLabel = "Nothing to show" } = props;
  const metric = metrics.find((m) => m.key === props.metric) ?? metrics[0]!;
  const labels = { ...DEFAULT_LABELS, ...props.labels };
  const reduced = useReducedMotion();
  const plotRef = useRef<HTMLDivElement>(null);
  const circleRefs = useRef(new Map<string, SVGCircleElement>());
  const [width, setWidth] = useState(0);
  const [rtl, setRtl] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isolate, setIsolate] = useState<string | null>(null);
  const [drag, setDrag] = useState<[number, number] | null>(null);
  const [innerBrush, setInnerBrush] = useState<[number, number] | null>(props.defaultBrush ?? null);
  const [innerHidden, setInnerHidden] = useState<string[]>(props.defaultHiddenCategories ?? []);
  const brush = props.brush !== undefined ? props.brush : innerBrush;
  const hidden = useMemo(() => new Set(props.hiddenCategories ?? innerHidden), [props.hiddenCategories, innerHidden]);
  const groupBy = props.groupBy ?? null;

  useEffect(() => {
    const el = plotRef.current;
    if (!el) return;
    const measure = () => {
      setWidth(el.clientWidth);
      setRtl(getComputedStyle(el).direction === "rtl");
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    const mo = new MutationObserver(measure);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["dir"] });
    return () => { ro.disconnect(); mo.disconnect(); };
  }, []);

  const layout: Layout | null = useMemo(
    () =>
      width > 0
        ? layoutBeeswarm({ data, metric, groupBy, groupOrder: props.groupOrder, hidden, width, height, rtl })
        : null,
    [data, metric, groupBy, props.groupOrder, hidden, width, height, rtl],
  );

  const setBrush = useCallback(
    (range: [number, number] | null) => {
      if (props.brush === undefined) setInnerBrush(range);
      const selected = range
        ? data.filter((d) => {
            const v = d.values[metric.key] ?? 0;
            return !hidden.has(d.category) && v >= range[0] && v <= range[1];
          })
        : [];
      props.onBrushChange?.(range, selected);
    },
    [data, hidden, metric.key, props],
  );

  const prevMetric = useRef(metric.key);
  useEffect(() => {
    if (prevMetric.current !== metric.key) {
      prevMetric.current = metric.key;
      if (brush) setBrush(null);
    }
  }, [metric.key, brush, setBrush]);

  useDotSprings({ layout, data, width, height, reduced, rtl, circleRefs });

  const shown = data.filter((d) => !hidden.has(d.category));
  const brushed = brush
    ? shown.filter((d) => {
        const v = d.values[metric.key] ?? 0;
        return v >= brush[0] && v <= brush[1];
      })
    : null;
  const summary = props.summarize
    ? props.summarize(brushed ?? shown, brushed)
    : `${brushed ? brushed.length : shown.length} ${brushed ? labels.selected : labels.items}`;
  const counts = useMemo(() => {
    const m = new Map<string, number>();
    for (const d of data) m.set(d.category, (m.get(d.category) ?? 0) + 1);
    return m;
  }, [data]);
  const active = activeId ? data.find((d) => d.id === activeId) : undefined;
  const activePlaced = activeId && layout ? layout.placed.get(activeId) : undefined;
  const catIndex = (key: string) => Math.max(categories.findIndex((c) => c.key === key), 0);
  const opacityFor = (d: BeeswarmDatum) => {
    if (hidden.has(d.category)) return 0;
    if (isolate && d.category !== isolate) return 0.14;
    if (brush) {
      const v = d.values[metric.key] ?? 0;
      if (v < brush[0] || v > brush[1]) return 0.2;
    }
    return 1;
  };

  const { onPointerDown, onPointerMove, onPointerUp, onKeyDown } = useBeeswarmInteractions({
    layout, width, rtl, metric, brush, setBrush, setActiveId, setDrag, activeId, plotRef,
  });

  const toggleCategory = (key: string) => {
    const next = hidden.has(key) ? [...hidden].filter((k) => k !== key) : [...hidden, key];
    if (props.hiddenCategories === undefined) setInnerHidden(next);
    props.onHiddenCategoriesChange?.(next);
  };
  const brushPx = layout && brush
    ? [layout.scale.x(brush[0]), layout.scale.x(brush[1])].map((v) => (rtl ? width - v : v)).sort((a, b) => a - b)
    : drag;

  const formatTick = (v: number) =>
    metric.formatTick ? metric.formatTick(v) : metric.format ? metric.format(v) : v.toLocaleString();

  return (
    <figure className={`grid gap-3 font-sans text-foreground ${props.className ?? ""}`}>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <Legend categories={categories} counts={counts} hidden={hidden} onToggle={toggleCategory} onIsolate={setIsolate} />
        <p aria-live="polite" dir="auto" className="relative h-5 text-[13px] leading-5 text-secondary">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={summary}
              initial={{ opacity: 0, y: reduced ? 0 : 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: reduced ? 0 : -4 }}
              transition={pickTransition(reduced, { duration: motionTokens.duration.fast, ease: motionTokens.ease.standard })}
              className="block whitespace-nowrap"
            >
              <bdi>{summary}</bdi>
            </motion.span>
          </AnimatePresence>
        </p>
      </div>
      <div
        ref={plotRef}
        role="group"
        aria-label={label}
        tabIndex={0}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={() => setActiveId(null)}
        onKeyDown={onKeyDown}
        className="relative touch-pan-y select-none outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        style={{ height: height + 28 }}
      >
        {layout ? (
          <>
            <svg width={width} height={height} className="block" aria-hidden="true">
              {layout.rows.slice(1).map((row) => (
                <line key={row.key} x1={0} x2={width} y1={row.top + 0.5} y2={row.top + 0.5} stroke="var(--border)" />
              ))}
              {layout.scale.ticks.map((tick) => {
                const x = rtl ? width - layout.scale.x(tick) : layout.scale.x(tick);
                return (
                  <line key={tick} x1={x + 0.5} x2={x + 0.5} y1={0} y2={height} stroke="var(--border-subtle)" />
                );
              })}
              {brushPx ? (
                <rect
                  x={brushPx[0]} y={0} width={Math.max(brushPx[1]! - brushPx[0]!, 0)} height={height} rx={6}
                  fill="color-mix(in oklab, var(--accent) 8%, transparent)"
                  stroke="color-mix(in oklab, var(--accent) 45%, transparent)"
                />
              ) : null}
              <g>
                {data.map((d) => (
                  <circle
                    key={d.id}
                    ref={(el) => { if (el) circleRefs.current.set(d.id, el); }}
                    cx={layout.placed.get(d.id)?.x ?? width / 2}
                    cy={layout.placed.get(d.id)?.y ?? height / 2}
                    r={layout.placed.has(d.id) ? layout.radius : 0.02}
                    fill={categoryColor(catIndex(d.category), categories[catIndex(d.category)]?.color)}
                    opacity={opacityFor(d)}
                    style={{ transition: "opacity 0.25s var(--ease-standard)" }}
                  />
                ))}
                {active && activePlaced ? (
                  <circle
                    cx={activePlaced.x} cy={activePlaced.y} r={layout.radius + 3.5} fill="none"
                    stroke={categoryColor(catIndex(active.category), categories[catIndex(active.category)]?.color)}
                    strokeWidth={1.5}
                  />
                ) : null}
              </g>
            </svg>
            {layout.rows.map((row) => (
              <span key={row.key} className="absolute start-0 flex gap-1.5 text-xs leading-[1.3] text-secondary" style={{ top: row.top + 4 }}>
                <bdi>{row.label}</bdi>
                <span className="text-muted">{row.count}</span>
              </span>
            ))}
            <div className="relative h-7 border-t border-[color-mix(in_oklab,var(--foreground)_18%,var(--surface))]">
              {layout.scale.ticks.map((tick) => {
                const x = rtl ? width - layout.scale.x(tick) : layout.scale.x(tick);
                return (
                  <span
                    key={tick}
                    className="absolute top-[9px] -translate-x-1/2 text-xs leading-none text-muted"
                    style={{ insetInlineStart: rtl ? width - x : x }}
                  >
                    <bdi>{formatTick(tick)}</bdi>
                  </span>
                );
              })}
            </div>
            {shown.length === 0 ? (
              <p dir="auto" className="absolute inset-x-0 top-0 grid place-items-center text-sm text-muted" style={{ height }}>
                {emptyLabel}
              </p>
            ) : null}
            <AnimatePresence>
              {active && activePlaced ? (
                <Tooltip
                  key="tip"
                  datum={active}
                  metric={metric}
                  metrics={metrics}
                  category={categories[catIndex(active.category)]}
                  categoryIndex={catIndex(active.category)}
                  x={activePlaced.x}
                  y={activePlaced.y}
                  width={width}
                  reduced={reduced}
                />
              ) : null}
            </AnimatePresence>
            <p aria-live="polite" dir="auto" className="sr-only">
              {active
                ? `${active.label}, ${metric.format ? metric.format(active.values[metric.key] ?? 0) : active.values[metric.key]} ${metric.label}, ${categories[catIndex(active.category)]?.label ?? active.category}${activePlaced?.row ? `, ${activePlaced.row}` : ""}`
                : ""}
            </p>
          </>
        ) : null}
      </div>
      <HiddenTable data={data} metrics={metrics} metric={metric} categories={categories} label={label} labels={labels} />
    </figure>
  );
}

export default Beeswarm;
