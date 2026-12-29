"use client";

import { SquareActivity } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { DEFAULT_SERVICES } from "./defaults";
import { paint, type RefMap } from "./frame";
import { CYCLE, buildTree, computeLayout, layoutServices, pickSlow } from "./geometry";
import { Stage } from "./parts";
import { DEFAULT_LABELS, DEFAULT_SPANS, type ObservabilityTraceProps } from "./types";

export function ObservabilityTrace(props: ObservabilityTraceProps) {
  const {
    spans: spanProp = DEFAULT_SPANS,
    services: serviceProp = DEFAULT_SERVICES,
    title,
    labels: labelProp,
    speed = 1,
    paused = false,
    accent,
    hideMap = false,
    label,
    caption,
    className,
    style,
  } = props;
  const labels = { ...DEFAULT_LABELS, ...labelProp };
  const reduced = useReducedMotion();
  const rootRef = useRef<HTMLElement>(null);
  const refs = useRef<RefMap>(new Map());
  const [width, setWidth] = useState(904);
  const [rtl, setRtl] = useState(false);
  const [hover, setHover] = useState<string | null>(null);
  const hoverRef = useRef<string | null>(null);
  hoverRef.current = hover;

  const spans = useMemo(() => buildTree(spanProp), [spanProp]);
  const layout = useMemo(() => computeLayout(width, spans, hideMap), [width, spans, hideMap]);
  const { nodes, edges } = useMemo(
    () => layoutServices(spans, serviceProp, layout),
    [spans, serviceProp, layout],
  );
  const services = useMemo(() => new Map(serviceProp.map((s) => [s.id, s])), [serviceProp]);
  const slow = useMemo(() => pickSlow(spans), [spans]);
  const slowPath = useMemo(() => {
    const path = new Set<string>();
    let current = slow;
    while (current) {
      path.add(`node:${current.service}`);
      const parent = spans.find((s) => s.id === current?.parent);
      if (parent && parent.service !== current.service) path.add(`${parent.service}->${current.service}`);
      current = parent;
    }
    return path;
  }, [slow, spans]);
  const root = spans[0];
  const heading = title ?? root?.name ?? "";
  const failures = spans.filter((s) => s.error);
  const ariaLabel =
    label ??
    `${heading}. ${spans.length} ${labels.spans} across ${nodes.length} ${labels.services}. ` +
      (slow ? `${labels.slow} span ${slow.name} at ${slow.duration} ms. ` : "") +
      failures.map((s) => `${s.name} failed${typeof s.error === "string" ? ` with ${s.error}` : ""}.`).join(" ");

  const register = (key: string) => (el: Element | null) => {
    if (el) refs.current.set(key, el);
    else refs.current.delete(key);
  };

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const measure = () => {
      setWidth(Math.max(280, Math.round(el.firstElementChild?.clientWidth ?? el.clientWidth)));
      setRtl(Boolean(el.closest('[dir="rtl"]')));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const ctx = { layout, spans, nodes, edges, slow, slowPath, rtl };
  const ctxRef = useRef(ctx);
  ctxRef.current = ctx;
  const stateRef = useRef({ speed, paused, reduced });
  stateRef.current = { speed, paused, reduced };

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let time = 0;
    let rate = 0;
    let visible = true;
    const el = rootRef.current;
    const io = el
      ? new IntersectionObserver(([entry]) => { visible = Boolean(entry?.isIntersecting); }, { threshold: 0.05 })
      : null;
    if (el && io) io.observe(el);
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const state = stateRef.current;
      if (state.reduced || state.speed === 0) {
        paint(refs.current, { ...ctxRef.current, hover: hoverRef.current }, 7);
        return;
      }
      const target = state.paused || !visible || document.hidden
        ? 0
        : state.speed * (hoverRef.current ? 0.5 : 1);
      rate += (target - rate) * (1 - Math.exp(-dt * 7));
      time = (time + dt * rate) % CYCLE;
      paint(refs.current, { ...ctxRef.current, hover: hoverRef.current }, time);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); io?.disconnect(); };
  }, []);

  const hoverNode = nodes.find((n) => n.id === hover);
  const tagLeft = hoverNode
    ? Math.min(Math.max(hoverNode.x - 90, 8), Math.max(8, width - 188))
    : 0;

  return (
    <figure
      ref={rootRef}
      role="img"
      aria-label={ariaLabel}
      className={`@container relative w-full font-sans text-foreground [--ot-accent:var(--ot-base,var(--accent))] [--ot-danger:var(--danger)] [--ot-muted:color-mix(in_oklab,var(--foreground)_58%,var(--surface))] [--ot-hair:color-mix(in_oklab,var(--foreground)_14%,var(--surface))] [--ot-bar:color-mix(in_oklab,var(--foreground)_18%,var(--surface))] dark:[--ot-accent:oklch(from_var(--ot-base,var(--accent))_calc(max(l,min(l+0.08,0.63)))_c_h)] dark:[--ot-danger:oklch(from_var(--danger)_calc(max(l,min(l+0.19,0.72)))_c_h)] dark:[--ot-bar:color-mix(in_oklab,var(--foreground)_27%,var(--surface))] ${className ?? ""}`}
      style={{ ...(accent ? { "--ot-base": accent } : {}), ...style } as React.CSSProperties}
    >
      <div className="overflow-hidden rounded-3xl border border-border bg-surface max-[639px]:rounded-none max-[639px]:border-0 max-[639px]:bg-transparent">
        <div className="flex h-12 items-center gap-2 border-b border-border-subtle px-5 max-[639px]:h-11 max-[639px]:border-b-0 max-[639px]:px-[14px]">
          <SquareActivity className="size-4 shrink-0 text-[var(--ot-muted)]" aria-hidden="true" />
          <bdi dir="ltr" className="font-mono text-xs font-medium whitespace-nowrap">{heading}</bdi>
          <span className="text-xs whitespace-nowrap text-[var(--ot-muted)] max-[639px]:hidden">
            <bdi dir="ltr">{spans.length} {labels.spans}, {nodes.length} {labels.services}</bdi>
          </span>
          <span
            ref={register("count")}
            className="ms-auto text-xs font-medium whitespace-nowrap text-secondary tabular-nums"
          >
            {"\u2066"}{layout.total} ms{"\u2069"}
          </span>
        </div>
        <div className="relative">
          <Stage
            layout={layout} spans={spans} nodes={nodes} edges={edges} services={services}
            slow={slow} labels={labels} rtl={rtl} register={register} onHover={setHover}
          />
          {hoverNode && layout.map && (
            <div
              className="pointer-events-none absolute z-10 rounded-md bg-foreground px-2 py-[3px] text-xs font-medium whitespace-nowrap text-background shadow-[var(--shadow-raised)]"
              style={{ top: hoverNode.y - 44, insetInlineStart: tagLeft }}
            >
              <bdi dir="ltr">{hoverNode.detail}</bdi>
            </div>
          )}
        </div>
      </div>
      {caption && <figcaption className="pt-3 text-center text-[13px] text-secondary">{caption}</figcaption>}
    </figure>
  );
}
