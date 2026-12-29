import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { DEFAULT_CORE, DEFAULT_DESTINATIONS, DEFAULT_SOURCES } from "./defaults";
import { START_PHASE } from "./engine";
import { drawFrame, drawStill, type FrameContext, type FrameRefs } from "./frame";
import { computeLayout, pathD, samplePath, type ChipBox } from "./geometry";
import { Caption, Chip, CoreCaption, Tag } from "./parts";
import { PATH_STROKE, PathLayer, RecordLayer } from "./stage-svg";
import type { DataFlowProps, HoverTarget } from "./types";

export function DataFlow({
  sources = DEFAULT_SOURCES,
  destinations = DEFAULT_DESTINATIONS,
  core,
  speed = 1,
  paused = false,
  accent = "var(--accent)",
  label,
  caption,
  className,
  style,
}: DataFlowProps) {
  const coreCfg = { ...DEFAULT_CORE, ...core };
  const stageRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(904);
  const [hover, setHover] = useState<HoverTarget>(null);
  const [reduced, setReduced] = useState(false);
  const refs = useRef<FrameRefs>({
    ring: null, pulse: null, portHits: [], inTrails: [], morphGroups: [],
    rawRects: [], morphDone: [], outTrails: [], outGroups: [], chips: [], count: null,
  });
  const clock = useRef({ time: START_PHASE, factor: 1, velocity: 0, ring: { value: 40 } });
  const cache = useRef(new Map<string, string>());
  const live = useRef({ speed, paused, hover });
  live.current = { speed, paused, hover };

  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => setWidth(el.clientWidth || 904);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const layout = useMemo(
    () => computeLayout(width, sources.length, destinations.length),
    [width, sources.length, destinations.length],
  );
  const inSampled = useMemo(() => layout.inPaths.map((p) => samplePath(p, false)), [layout]);
  const outSampled = useMemo(() => layout.outPaths.map((p) => samplePath(p, true)), [layout]);
  const inPathDs = useMemo(() => layout.inPaths.map((p) => pathD(p, false)), [layout]);

  const ctxRef = useRef<FrameContext | null>(null);
  ctxRef.current = {
    layout, inSampled, inPathDs, outSampled, destinations,
    sourceCount: sources.length, countStart: coreCfg.countStart,
    hover, accent, cache: cache.current, ringAngle: clock.current.ring,
  };

  useEffect(() => {
    cache.current.clear();
    const ctx = ctxRef.current;
    if (ctx) drawFrame(refs.current, ctx, clock.current.time, 0);
  }, [layout]);

  useEffect(() => {
    if (reduced) {
      cache.current.clear();
      const ctx = ctxRef.current;
      if (ctx) drawStill(refs.current, ctx);
      return;
    }
    let raf = 0;
    let last = performance.now();
    let visible = true;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!visible || document.hidden) return;
      const { speed: sp, paused: pz, hover: hv } = live.current;
      const target = pz ? 0 : sp * (hv ? 0.55 : 1);
      const c = clock.current;
      // Critically damped spring toward the target speed factor.
      const stiffness = 42;
      const accel = stiffness * (target - c.factor) - 2 * Math.sqrt(stiffness) * c.velocity;
      c.velocity += accel * dt;
      c.factor = Math.max(0, c.factor + c.velocity * dt);
      c.time += dt * c.factor;
      const ctx = ctxRef.current;
      if (ctx && c.factor > 0.0005) drawFrame(refs.current, ctx, c.time, dt * c.factor);
    };
    raf = requestAnimationFrame(tick);
    const el = stageRef.current;
    const io = el
      ? new IntersectionObserver(([entry]) => {
          visible = entry?.isIntersecting ?? true;
          last = performance.now();
        })
      : null;
    if (el && io) io.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      io?.disconnect();
    };
  }, [reduced]);

  const ariaLabel =
    label ??
    `Data flow: ${sources.map((s) => s.label).join(", ")} flow into ${coreCfg.label}, then out to ${destinations.map((d) => d.label).join(", ")}.`;
  const pathState = (kind: "in" | "out", index: number) => {
    if (!hover || hover.kind === "core") return { stroke: PATH_STROKE, opacity: 1 };
    const on =
      (kind === "in" && hover.kind === "source" && hover.index === index) ||
      (kind === "out" && hover.kind === "destination" && hover.index === index);
    const linked =
      (kind === "out" && hover.kind === "source" && (destinations[index]?.share ?? 1) >= 0.5) ||
      (kind === "in" && hover.kind === "destination" && (destinations[hover.index]?.share ?? 1) >= 0.5);
    if (on) return { stroke: accent, opacity: 1 };
    return { stroke: PATH_STROKE, opacity: linked ? 0.85 : 0.45 };
  };
  const chipLinked = (kind: "source" | "destination", index: number) => {
    if (!hover || hover.kind === "core") return false;
    if (kind === "destination" && hover.kind === "source")
      return (destinations[index]?.share ?? 1) >= 0.5;
    if (kind === "source" && hover.kind === "destination")
      return (destinations[hover.index]?.share ?? 1) >= 0.5;
    return false;
  };
  const setHoverFor = (target: HoverTarget) => (on: boolean) => setHover(on ? target : null);

  return (
    <figure role="img" aria-label={ariaLabel} className={`relative w-full ${className ?? ""}`} style={style}>
      <div ref={stageRef} className="relative w-full" style={{ height: layout.height }}>
        <PathLayer layout={layout} pathState={pathState} />
        {sources.map((node, i) => (
          <Chip
            key={node.id ?? node.label}
            node={node}
            box={layout.sources[i] as ChipBox}
            stacked={layout.stacked}
            active={hover?.kind === "source" && hover.index === i}
            linked={chipLinked("source", i)}
            accent={accent}
            onHover={setHoverFor({ kind: "source", index: i })}
            chipRef={(el) => {
              refs.current.chips[i] = el;
            }}
          />
        ))}
        {destinations.map((node, i) => (
          <Chip
            key={node.id ?? node.label}
            node={node}
            box={layout.destinations[i] as ChipBox}
            stacked={layout.stacked}
            active={hover?.kind === "destination" && hover.index === i}
            linked={chipLinked("destination", i)}
            accent={accent}
            onHover={setHoverFor({ kind: "destination", index: i })}
            chipRef={(el) => {
              refs.current.chips[sources.length + i] = el;
            }}
          />
        ))}
        <div
          data-node=""
          onPointerEnter={(e) => {
            if (e.pointerType === "mouse") setHover({ kind: "core" });
          }}
          onPointerLeave={() => setHover(null)}
          className="absolute rounded-[28%] border bg-[var(--surface)] transition-[border-color] duration-200"
          style={{
            insetInlineStart: layout.core.x,
            top: layout.core.y,
            width: layout.core.size,
            height: layout.core.size,
            borderColor:
              hover?.kind === "core"
                ? accent
                : `color-mix(in oklab, ${accent} 20%, var(--border))`,
          }}
        />
        <CoreCaption
          label={coreCfg.label}
          countLabel={coreCfg.countLabel}
          x={layout.caption.x}
          y={layout.caption.y}
          align={layout.caption.align}
          initialCount={coreCfg.countStart.toLocaleString("en-US")}
          countRef={(el) => {
            refs.current.count = el;
          }}
        />
        <RecordLayer layout={layout} destinations={destinations} accent={accent} refs={refs} />
        {sources.map((node, i) =>
          node.detail ? (
            <Tag
              key={`tag-s-${node.id ?? node.label}`}
              text={node.detail}
              visible={hover?.kind === "source" && hover.index === i}
              style={{
                insetInlineStart: (layout.sources[i]?.x ?? 0) + 1,
                top: (layout.sources[i]?.y ?? 0) + (layout.sources[i]?.h ?? 0) + 3,
              }}
            />
          ) : null,
        )}
        {destinations.map((node, i) =>
          node.detail ? (
            <Tag
              key={`tag-d-${node.id ?? node.label}`}
              text={node.detail}
              visible={hover?.kind === "destination" && hover.index === i}
              style={{
                insetInlineEnd: 1,
                top: layout.stacked
                  ? (layout.destinations[i]?.y ?? 0) - 24
                  : (layout.destinations[i]?.y ?? 0) + (layout.destinations[i]?.h ?? 0) + 3,
              }}
            />
          ) : null,
        )}
        {coreCfg.detail ? (
          <div
            className="pointer-events-none absolute inset-x-0 z-10 flex justify-center"
            style={{ top: layout.core.y - 24 }}
          >
            <Tag text={coreCfg.detail} visible={hover?.kind === "core"} style={{ position: "relative" }} />
          </div>
        ) : null}
      </div>
      {caption ? <Caption>{caption}</Caption> : null}
    </figure>
  );
}
