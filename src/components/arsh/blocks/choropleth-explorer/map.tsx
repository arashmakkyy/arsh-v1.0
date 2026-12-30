import { useEffect, useRef, useState } from "react";
import { animate, useMotionValue, useReducedMotion } from "motion/react";
import { binIndexFor, formatValue, ordinal, type Bin } from "./math";
import { binColor, NO_DATA_COLOR } from "./legend";
import type { ChoroplethMetric, ChoroplethRegion } from "./types";
export interface Camera {
  x: number;
  y: number;
  scale: number;
}
export function cameraFor(
  region: ChoroplethRegion | null,
  viewBox: [number, number],
): Camera {
  if (!region?.bbox) return { x: 0, y: 0, scale: 1 };
  const [bx, by, bw, bh] = region.bbox;
  const scale = Math.min(viewBox[0] / (bw * 1.25), viewBox[1] / (bh * 1.25), 6);
  return {
    scale,
    x: viewBox[0] / 2 - (bx + bw / 2) * scale,
    y: viewBox[1] / 2 - (by + bh / 2) * scale,
  };
}
interface TipState {
  region: ChoroplethRegion;
  rank: number;
  total: number;
  x: number;
  y: number;
}
export function ChoroplethMapView({
  regions,
  contextRegions,
  bins,
  contextBins,
  metric,
  metrics,
  viewBox,
  camera,
  activeBin,
  hoveredId,
  focusedId,
  pinnedId,
  zoomedRegion,
  noAccounts,
  selectHint,
  onHover,
  onOpen,
  ariaLabel,
}: {
  regions: ChoroplethRegion[];
  contextRegions: ChoroplethRegion[] | null;
  bins: Bin[];
  contextBins: Bin[];
  metric: ChoroplethMetric;
  metrics: ChoroplethMetric[];
  viewBox: [number, number];
  camera: Camera;
  activeBin: number | null;
  hoveredId: string | null;
  focusedId: string | null;
  pinnedId: string | null;
  zoomedRegion: ChoroplethRegion | null;
  noAccounts: string;
  selectHint: (region: ChoroplethRegion) => string;
  onHover: (id: string | null) => void;
  onOpen: (region: ChoroplethRegion) => void;
  ariaLabel: string;
}) {
  const reduced = useReducedMotion();
  const frameRef = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState<TipState | null>(null);
  const cx = useMotionValue(0);
  const cy = useMotionValue(0);
  const cs = useMotionValue(1);
  const gRef = useRef<SVGGElement>(null);
  useEffect(() => {
    const apply = () =>
      gRef.current?.setAttribute(
        "transform",
        `translate(${cx.get()} ${cy.get()}) scale(${cs.get()})`,
      );
    apply();
    const unsubs = [cx.on("change", apply), cy.on("change", apply), cs.on("change", apply)];
    return () => unsubs.forEach((u) => u());
  }, [cx, cy, cs]);
  useEffect(() => {
    const spring = { type: "spring" as const, stiffness: 170, damping: 26, mass: 1 };
    const opts = reduced ? { duration: 0 } : spring;
    const a = animate(cx, camera.x, opts);
    const b = animate(cy, camera.y, opts);
    const c = animate(cs, camera.scale, opts);
    return () => {
      a.stop();
      b.stop();
      c.stop();
    };
  }, [camera, reduced, cx, cy, cs]);
  const ranked = [...regions].sort(
    (a, b) => (b.values[metric.id] ?? -Infinity) - (a.values[metric.id] ?? -Infinity),
  );
  const rankOf = new Map(ranked.map((r, i) => [r.id, i + 1]));
  const fillFor = (region: ChoroplethRegion, context: boolean) => {
    const value = region.values[metric.id] ?? null;
    if (context) {
      const parent = contextBins[binIndexFor(contextBins, value)];
      return value === null || !parent ? NO_DATA_COLOR : binColor(parent, 0.26);
    }
    const index = binIndexFor(bins, value);
    return value === null ? NO_DATA_COLOR : binColor(bins[index]!);
  };
  const dimmed = (region: ChoroplethRegion) => {
    if (activeBin === null) return false;
    return binIndexFor(bins, region.values[metric.id] ?? null) !== activeBin;
  };
  const pathProps = (region: ChoroplethRegion, context: boolean) => ({
    d: region.path,
    fill: fillFor(region, context),
    stroke: "var(--surface)",
    strokeWidth: 1,
    vectorEffect: "non-scaling-stroke" as const,
    style: {
      opacity: context ? 1 : dimmed(region) ? 0.25 : 1,
      transition: reduced ? "none" : "fill 450ms ease, opacity 250ms ease",
      cursor: context ? "default" : "pointer",
    },
  });
  const origin = zoomedRegion?.origin;
  const subTransform = origin
    ? `translate(${origin[0]} ${origin[1]}) scale(${origin[2]})`
    : undefined;
  return (
    <div ref={frameRef} className="relative">
      <svg
        viewBox={`0 0 ${viewBox[0]} ${viewBox[1]}`}
        role="img"
        aria-label={ariaLabel}
        className="block h-auto w-full"
        onPointerLeave={() => {
          onHover(null);
          setTip(null);
        }}
      >
        <g ref={gRef}>
          {contextRegions?.map((region) => (
            <path key={`ctx-${region.id}`} {...pathProps(region, true)} />
          ))}
          <g transform={contextRegions ? subTransform : undefined}>
            {regions.map((region) => (
              <path
                key={region.id}
                {...pathProps(region, false)}
                onPointerEnter={(event) => {
                  onHover(region.id);
                  const rect = frameRef.current?.getBoundingClientRect();
                  if (rect && event.pointerType === "mouse") {
                    setTip({
                      region,
                      rank: rankOf.get(region.id) ?? 0,
                      total: regions.length,
                      x: event.clientX - rect.left,
                      y: event.clientY - rect.top,
                    });
                  }
                }}
                onPointerMove={(event) => {
                  const rect = frameRef.current?.getBoundingClientRect();
                  if (rect && event.pointerType === "mouse") {
                    setTip((prev) =>
                      prev
                        ? { ...prev, x: event.clientX - rect.left, y: event.clientY - rect.top }
                        : prev,
                    );
                  }
                }}
                onClick={() => onOpen(region)}
              />
            ))}
          </g>
          {[hoveredId, focusedId, pinnedId]
            .filter((id, i, arr): id is string => !!id && arr.indexOf(id) === i)
            .map((id) => {
              const region = regions.find((r) => r.id === id);
              if (!region) return null;
              return (
                <path
                  key={`outline-${id}`}
                  d={region.path}
                  transform={contextRegions ? subTransform : undefined}
                  fill="none"
                  stroke="var(--foreground)"
                  strokeWidth={1.25}
                  vectorEffect="non-scaling-stroke"
                  pointerEvents="none"
                />
              );
            })}
        </g>
      </svg>
      {tip && (
        <div
          aria-hidden
          className="pointer-events-none absolute z-20 w-[200px] rounded-[12px] border border-border bg-surface px-3 py-2.5 shadow-[var(--shadow-floating)]"
          style={{
            insetInlineStart: Math.min(
              Math.max(tip.x + 14, 0),
              (frameRef.current?.clientWidth ?? 400) - 208,
            ),
            top: Math.max(tip.y - 12, 0),
          }}
        >
          <p className="text-[13px] font-medium leading-[18px] text-foreground" dir="auto">
            {tip.region.name}
          </p>
          <p className="text-xs leading-4 text-muted">
            <bdi dir="ltr">
              {ordinal(tip.rank)} of {tip.total}
            </bdi>
          </p>
          <dl className="mt-2 flex flex-col gap-1">
            {metrics.map((m) => (
              <div key={m.id} className="flex items-baseline justify-between gap-3">
                <dt className="text-xs text-muted" dir="auto">
                  {m.label}
                </dt>
                <dd className="text-xs font-medium text-foreground tabular-nums" dir="ltr">
                  {formatValue(tip.region.values[m.id] ?? null, m, noAccounts)}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-2 text-xs text-muted" dir="auto">
            {selectHint(tip.region)}
          </p>
        </div>
      )}
    </div>
  );
}
