import { useEffect, useRef, type PointerEvent as ReactPointerEvent, type RefObject } from "react";
import type { Layout } from "./beeswarm-math";
import type { BeeswarmDatum, BeeswarmMetric } from "./types";

interface DotState { x: number; y: number; r: number; vx: number; vy: number; vr: number; at: number }

/** One rAF loop integrates every dot's spring, released in x order by its new x. */
export function useDotSprings(args: {
  layout: Layout | null;
  data: BeeswarmDatum[];
  width: number;
  height: number;
  reduced: boolean | null;
  rtl: boolean;
  circleRefs: RefObject<Map<string, SVGCircleElement>>;
}) {
  const { layout, data, width, height, reduced, rtl, circleRefs } = args;
  const dots = useRef(new Map<string, DotState>());
  const raf = useRef(0);
  useEffect(() => {
    if (!layout) return;
    const now = performance.now();
    for (const d of data) {
      const target = layout.placed.get(d.id);
      const cur = dots.current.get(d.id);
      const delay = ((rtl ? width - (target?.x ?? 0) : target?.x ?? 0) / Math.max(width, 1)) * 320;
      if (!cur) {
        const center = layout.rows.find((r) => r.key === target?.row)?.center ?? height / 2;
        dots.current.set(d.id, {
          x: target?.x ?? width / 2, y: center, r: 0, vx: 0, vy: 0, vr: 0, at: now + delay,
        });
      } else if (target) {
        cur.at = now + delay;
      }
    }
    cancelAnimationFrame(raf.current);
    const tick = () => {
      const t = performance.now();
      let moving = false;
      for (const d of data) {
        const s = dots.current.get(d.id);
        const el = circleRefs.current.get(d.id);
        if (!s || !el) continue;
        const target = layout.placed.get(d.id);
        const tx = target?.x ?? s.x;
        const ty = target?.y ?? s.y;
        const tr = target ? layout.radius : 0.02;
        if (reduced) {
          s.x = tx; s.y = ty; s.r = tr;
        } else if (t >= s.at) {
          const k = 0.16, damp = 0.78;
          s.vx = (s.vx + (tx - s.x) * k) * damp;
          s.vy = (s.vy + (ty - s.y) * k) * damp;
          s.vr = (s.vr + (tr - s.r) * k) * damp;
          s.x += s.vx; s.y += s.vy; s.r += s.vr;
          if (Math.abs(tx - s.x) + Math.abs(ty - s.y) + Math.abs(tr - s.r) > 0.05) moving = true;
          else { s.x = tx; s.y = ty; s.r = tr; }
        } else moving = true;
        el.setAttribute("cx", s.x.toFixed(2));
        el.setAttribute("cy", s.y.toFixed(2));
        el.setAttribute("r", Math.max(s.r, 0.02).toFixed(2));
      }
      if (moving) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [layout, data, width, height, reduced, rtl, circleRefs]);
}

export function useBeeswarmInteractions(args: {
  layout: Layout | null;
  width: number;
  rtl: boolean;
  metric: BeeswarmMetric;
  brush: [number, number] | null;
  setBrush: (range: [number, number] | null) => void;
  setActiveId: (id: string | null) => void;
  setDrag: (px: [number, number] | null) => void;
  activeId: string | null;
  plotRef: RefObject<HTMLDivElement | null>;
}) {
  const { layout, width, rtl, metric, brush, setBrush, setActiveId, setDrag, activeId, plotRef } = args;
  const dragStart = useRef<{ x: number; y: number; brushing: boolean } | null>(null);
  const anchor = useRef<number | null>(null);
  const nearest = (px: number, py: number) => {
    if (!layout) return null;
    let best: string | null = null;
    let bestDist = 24;
    for (const p of layout.placed.values()) {
      const dist = Math.hypot(p.x - px, p.y - py);
      if (dist < bestDist) { bestDist = dist; best = p.datum.id; }
    }
    return best;
  };
  const local = (e: ReactPointerEvent) => {
    const rect = plotRef.current!.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };
  const onPointerDown = (e: ReactPointerEvent) => {
    dragStart.current = { ...local(e), brushing: false };
    (e.target as Element).setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e: ReactPointerEvent) => {
    const p = local(e);
    const start = dragStart.current;
    if (start && e.buttons > 0) {
      if (Math.abs(p.x - start.x) > 4 && !start.brushing) { start.brushing = true; setActiveId(null); }
      if (start.brushing && layout) {
        const a = layout.scale.invert(rtl ? width - start.x : start.x);
        const b = layout.scale.invert(rtl ? width - p.x : p.x);
        setDrag([Math.min(start.x, p.x), Math.max(start.x, p.x)]);
        setBrush([Math.min(a, b), Math.max(a, b)]);
      }
      return;
    }
    if (e.pointerType === "mouse") setActiveId(nearest(p.x, p.y));
  };
  const onPointerUp = (e: ReactPointerEvent) => {
    const start = dragStart.current;
    dragStart.current = null;
    setDrag(null);
    if (!start || start.brushing) return;
    const p = local(e);
    const hit = nearest(p.x, p.y);
    setActiveId(hit);
    if (!hit && brush) setBrush(null);
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!layout) return;
    const ordered = [...layout.placed.values()].sort(
      (a, b) => (a.datum.values[metric.key] ?? 0) - (b.datum.values[metric.key] ?? 0),
    );
    if (!ordered.length) return;
    const idx = ordered.findIndex((p) => p.datum.id === activeId);
    const flip = rtl ? -1 : 1;
    const move = (next: number) => {
      const clamped = Math.min(Math.max(next, 0), ordered.length - 1);
      setActiveId(ordered[clamped]!.datum.id);
      if (e.shiftKey) {
        if (anchor.current === null)
          anchor.current = ordered[Math.max(idx, 0)]!.datum.values[metric.key] ?? 0;
        const v = ordered[clamped]!.datum.values[metric.key] ?? 0;
        setBrush([Math.min(anchor.current, v), Math.max(anchor.current, v)]);
      } else anchor.current = null;
    };
    if (e.key === "ArrowRight") { e.preventDefault(); move((idx < 0 ? -1 : idx) + flip); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); move((idx < 0 ? ordered.length : idx) - flip); }
    else if (e.key === "Home") { e.preventDefault(); move(0); }
    else if (e.key === "End") { e.preventDefault(); move(ordered.length - 1); }
    else if ((e.key === "ArrowUp" || e.key === "ArrowDown") && idx >= 0) {
      e.preventDefault();
      const cur = ordered[idx]!;
      const rowIdx = layout.rows.findIndex((r) => r.key === cur.row);
      const targetRow = layout.rows[rowIdx + (e.key === "ArrowDown" ? 1 : -1)];
      if (targetRow) {
        const best = ordered
          .filter((p) => p.row === targetRow.key)
          .sort((a, b) => Math.abs(a.x - cur.x) - Math.abs(b.x - cur.x))[0];
        if (best) setActiveId(best.datum.id);
      }
    } else if (e.key === "Escape") {
      setActiveId(null);
      anchor.current = null;
      if (brush) setBrush(null);
    }
  };
  return { onPointerDown, onPointerMove, onPointerUp, onKeyDown };
}
