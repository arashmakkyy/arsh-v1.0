import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { animate, useReducedMotion } from "motion/react";
import { motionTokens } from "../../lib/motion-tokens";
import { axisDir, clamp, layoutWeb, polygonPath, type Point, type WebLayout } from "./geometry";
import type { RadarAxis, RadarSeries } from "./types";

const SLOTS = 3;
const MORPH = { type: "spring", stiffness: 170, damping: 19, mass: 1 } as const;
const GLIDE = { type: "spring", stiffness: 380, damping: 32, mass: 0.9 } as const;

export interface RadarState {
  stageRef: React.RefObject<HTMLDivElement | null>;
  pathRefs: React.RefObject<(SVGPathElement | null)[]>;
  markerRefs: React.RefObject<(SVGCircleElement | null)[]>;
  layout: WebLayout;
  rtl: boolean;
  dirs: Point[];
  activeIndex: number | null;
  setActive: (index: number | null) => void;
  focusSlot: number | null;
  setFocusSlot: (slot: number | null) => void;
  pinSlot: (slot: number) => void;
  pointerAxis: (clientX: number, clientY: number) => void;
  fractions: number[][];
}

export function useRadar(
  axes: RadarAxis[],
  series: RadarSeries[],
  max: number,
  size: number,
  activeAxis: string | null | undefined,
  onActiveAxisChange: ((key: string | null) => void) | undefined,
): RadarState {
  const reduced = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const pathRefs = useRef<(SVGPathElement | null)[]>([]);
  const markerRefs = useRef<(SVGCircleElement | null)[]>([]);
  const [width, setWidth] = useState(0);
  const [rtl, setRtl] = useState(false);
  const [innerActive, setInnerActive] = useState<number | null>(null);
  const [hoverSlot, setHoverSlot] = useState<number | null>(null);
  const [pinnedSlot, setPinnedSlot] = useState<number | null>(null);
  const shownRef = useRef(false);
  const displayedRef = useRef<number[][]>(Array.from({ length: SLOTS }, () => axes.map(() => 0)));
  const markerPosRef = useRef<(Point | null)[]>([null, null, null]);
  const markerScaleRef = useRef(0);
  const animRef = useRef<{ stop: () => void } | null>(null);
  const markerAnimRef = useRef<{ stop: () => void } | null>(null);

  const layout = useMemo(() => layoutWeb(width, size), [width, size]);
  const dirs = useMemo(() => axes.map((_, i) => axisDir(i, axes.length, rtl)), [axes, rtl]);
  const fractions = useMemo(
    () =>
      Array.from({ length: SLOTS }, (_, slot) =>
        axes.map((axis) => {
          const value = series[slot]?.values[axis.key] ?? 0;
          return clamp(value / (axis.max ?? max), 0, 1);
        }),
      ),
    [axes, series, max],
  );

  const controlled = activeAxis !== undefined;
  const found = activeAxis ? axes.findIndex((a) => a.key === activeAxis) : -1;
  const activeIndex = controlled ? (found === -1 ? null : found) : innerActive;

  const setActive = useCallback(
    (index: number | null) => {
      if (!controlled) setInnerActive(index);
      onActiveAxisChange?.(index === null ? null : (axes[index]?.key ?? null));
    },
    [controlled, axes, onActiveAxisChange],
  );

  const paint = useCallback(() => {
    const { center, radius } = layout;
    for (let slot = 0; slot < SLOTS; slot++) {
      const path = pathRefs.current[slot];
      if (path) {
        const values = displayedRef.current[slot] ?? [];
        const hasShape = values.some((v) => v > 0.001);
        path.setAttribute(
          "d",
          hasShape
            ? polygonPath(
                dirs.map((dir, i) => ({
                  x: center.x + dir.x * radius * (values[i] ?? 0),
                  y: center.y + dir.y * radius * (values[i] ?? 0),
                })),
              )
            : "",
        );
      }
      const marker = markerRefs.current[slot];
      const pos = markerPosRef.current[slot];
      if (marker && pos) {
        marker.style.transform = `translate(${pos.x}px, ${pos.y}px) scale(${markerScaleRef.current})`;
      }
    }
  }, [layout, dirs]);

  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const measure = () => {
      setWidth(stage.clientWidth);
      setRtl(getComputedStyle(stage).direction === "rtl");
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(paint, [paint]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || width === 0) return;
    let cancelled = false;
    const run = () => {
      if (cancelled) return;
      animRef.current?.stop();
      const from = displayedRef.current.map((row) => [...row]);
      const to = fractions;
      if (reduced) {
        displayedRef.current = to.map((row) => [...row]);
        paint();
        return;
      }
      animRef.current = animate(0, 1, {
        ...MORPH,
        onUpdate: (t) => {
          displayedRef.current = to.map((row, slot) =>
            row.map((target, i) => {
              const start = from[slot]?.[i] ?? 0;
              return start + (target - start) * t;
            }),
          );
          paint();
        },
      });
    };
    if (shownRef.current) {
      run();
      return () => {
        cancelled = true;
      };
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          shownRef.current = true;
          observer.disconnect();
          run();
        }
      },
      { threshold: 0.25 },
    );
    observer.observe(stage);
    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [fractions, width, reduced, paint]);

  useEffect(() => {
    markerAnimRef.current?.stop();
    const { center, radius } = layout;
    const targets: (Point | null)[] = Array.from({ length: SLOTS }, (_, slot) => {
      if (activeIndex === null || !series[slot]) return markerPosRef.current[slot] ?? null;
      const dir = dirs[activeIndex];
      if (!dir) return markerPosRef.current[slot] ?? null;
      const f = fractions[slot]?.[activeIndex] ?? 0;
      return {
        x: center.x + dir.x * radius * f,
        y: center.y + dir.y * radius * f,
      };
    });
    const fromPos = markerPosRef.current.map((p) => (p ? { ...p } : null));
    const fromScale = markerScaleRef.current;
    const toScale = activeIndex === null ? 0 : 1;
    const apply = (t: number) => {
      markerPosRef.current = targets.map((target, slot) => {
        if (!target) return null;
        const start = fromPos[slot] ?? target;
        return {
          x: start.x + (target.x - start.x) * t,
          y: start.y + (target.y - start.y) * t,
        };
      });
      markerScaleRef.current = fromScale + (toScale - fromScale) * t;
      paint();
    };
    if (reduced) {
      apply(1);
      return;
    }
    markerAnimRef.current = animate(0, 1, {
      ...(activeIndex === null ? motionTokens.spring.responsive : GLIDE),
      onUpdate: apply,
    });
  }, [activeIndex, layout, dirs, fractions, series, reduced, paint]);

  const pointerAxis = useCallback(
    (clientX: number, clientY: number) => {
      const stage = stageRef.current;
      if (!stage || !axes.length) return;
      const rect = stage.getBoundingClientRect();
      const dx = clientX - rect.left - layout.center.x;
      const dy = clientY - rect.top - layout.center.y;
      if (Math.hypot(dx, dy) < 8) return;
      let best = 0;
      let bestDot = -Infinity;
      dirs.forEach((dir, i) => {
        const dot = (dir.x * dx + dir.y * dy) / Math.hypot(dx, dy);
        if (dot > bestDot) {
          bestDot = dot;
          best = i;
        }
      });
      if (best !== activeIndex) setActive(best);
    },
    [axes.length, layout.center, dirs, activeIndex, setActive],
  );

  return {
    stageRef,
    pathRefs,
    markerRefs,
    layout,
    rtl,
    dirs,
    activeIndex,
    setActive,
    focusSlot: hoverSlot ?? pinnedSlot,
    setFocusSlot: setHoverSlot,
    pinSlot: (slot) => setPinnedSlot((prev) => (prev === slot ? null : slot)),
    pointerAxis,
    fractions,
  };
}
