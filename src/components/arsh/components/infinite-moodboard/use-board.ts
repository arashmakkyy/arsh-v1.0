"use client";

import { useCallback, useEffect, useRef, type PointerEvent, type RefObject } from "react";
import { cellLayout, photoIndex, sameRange, visibleRange, type CellRange } from "./engine";
import type { MoodboardPhoto } from "./types";

interface BoardArgs {
  photos: MoodboardPhoto[];
  cell: number;
  size: { w: number; h: number };
  reduced: boolean | null;
  isOpen: boolean;
  rootRef: RefObject<HTMLDivElement | null>;
  tileEls: RefObject<Map<string, HTMLButtonElement>>;
  setSize: (s: { w: number; h: number }) => void;
  setRange: (fn: (prev: CellRange) => CellRange) => void;
  setGrabbing: (g: boolean) => void;
}

/** Camera, momentum, depth trail, drag and wheel panning for the board. */
export function useBoard(args: BoardArgs) {
  const cam = useRef({ x: 0, y: 0, vx: 0, vy: 0, tx: null as number | null, ty: null as number | null });
  const trail = useRef({ x: 0, y: 0 });
  const drag = useRef<{ id: number; x: number; y: number; moved: boolean; samples: { t: number; x: number; y: number }[] } | null>(null);
  const raf = useRef(0);
  const lastT = useRef(0);
  const live = useRef(args);
  live.current = args;

  const paint = useCallback(() => {
    const { photos, cell, size, tileEls, setRange } = live.current;
    const { x: camX, y: camY } = cam.current;
    for (const el of tileEls.current.values()) {
      const col = Number(el.dataset.col);
      const row = Number(el.dataset.row);
      const photo = photos[photoIndex(col, row, photos.length)];
      if (!photo) continue;
      const lay = cellLayout(col, row, cell, photo);
      const x = col * cell + cell / 2 + lay.ox - camX + trail.current.x * lay.depth - lay.width / 2;
      const y = row * cell + cell / 2 + lay.oy - camY + trail.current.y * lay.depth - lay.height / 2;
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    }
    const next = visibleRange(camX, camY, size.w, size.h, cell);
    setRange((prev) => (sameRange(prev, next) ? prev : next));
  }, []);

  const step = useCallback((t: number) => {
    const reduced = live.current.reduced;
    const dt = Math.min(0.05, lastT.current ? (t - lastT.current) / 1000 : 0.016);
    lastT.current = t;
    const c = cam.current;
    if (!drag.current) {
      if (c.tx !== null && c.ty !== null) {
        const k = reduced ? 1 : 1 - Math.exp(-dt * 7);
        c.vx = ((c.tx - c.x) * k) / Math.max(dt, 0.001);
        c.vy = ((c.ty - c.y) * k) / Math.max(dt, 0.001);
        c.x += (c.tx - c.x) * k;
        c.y += (c.ty - c.y) * k;
        if (Math.abs(c.tx - c.x) < 0.5 && Math.abs(c.ty - c.y) < 0.5) {
          c.x = c.tx; c.y = c.ty; c.tx = null; c.ty = null; c.vx = 0; c.vy = 0;
        }
      } else if (!reduced && (Math.abs(c.vx) > 4 || Math.abs(c.vy) > 4)) {
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        const decay = Math.exp(-dt * 2.1);
        c.vx *= decay;
        c.vy *= decay;
      } else {
        c.vx = 0; c.vy = 0;
      }
    }
    const tk = 1 - Math.exp(-dt * 9);
    trail.current.x += ((reduced ? 0 : -c.vx * 0.045) - trail.current.x) * tk;
    trail.current.y += ((reduced ? 0 : -c.vy * 0.045) - trail.current.y) * tk;
    paint();
    const busy = drag.current !== null || c.tx !== null || Math.abs(c.vx) > 4 || Math.abs(c.vy) > 4 ||
      Math.abs(trail.current.x) > 0.2 || Math.abs(trail.current.y) > 0.2;
    raf.current = busy ? requestAnimationFrame(step) : 0;
    if (!busy) lastT.current = 0;
  }, [paint]);

  const kick = useCallback(() => {
    if (!raf.current) {
      lastT.current = 0;
      raf.current = requestAnimationFrame(step);
    }
  }, [step]);

  const glideTo = useCallback((x: number, y: number) => {
    cam.current.tx = x;
    cam.current.ty = y;
    kick();
  }, [kick]);

  useEffect(() => {
    const root = live.current.rootRef.current;
    if (!root) return;
    const ro = new ResizeObserver(() => {
      const r = root.getBoundingClientRect();
      live.current.setSize({ w: r.width, h: r.height });
    });
    ro.observe(root);
    const onWheel = (e: WheelEvent) => {
      if (live.current.isOpen) return;
      e.preventDefault();
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? live.current.size.h : 1;
      cam.current.tx = null; cam.current.ty = null;
      cam.current.x += e.deltaX * unit;
      cam.current.y += e.deltaY * unit;
      cam.current.vx = e.deltaX * unit * 8;
      cam.current.vy = e.deltaY * unit * 8;
      kick();
    };
    root.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      ro.disconnect();
      root.removeEventListener("wheel", onWheel);
      cancelAnimationFrame(raf.current);
      raf.current = 0;
    };
  }, [kick]);

  const handlers = {
    onPointerDown: (e: PointerEvent) => {
      if (live.current.isOpen || e.button > 0) return;
      drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false, samples: [{ t: performance.now(), x: e.clientX, y: e.clientY }] };
      cam.current.tx = null; cam.current.ty = null; cam.current.vx = 0; cam.current.vy = 0;
      live.current.setGrabbing(true);
      kick();
    },
    onPointerMove: (e: PointerEvent) => {
      const d = drag.current;
      if (!d || d.id !== e.pointerId) return;
      const dx = e.clientX - d.x;
      const dy = e.clientY - d.y;
      if (Math.abs(e.clientX - (d.samples[0]?.x ?? e.clientX)) + Math.abs(e.clientY - (d.samples[0]?.y ?? e.clientY)) > 6) d.moved = true;
      d.x = e.clientX; d.y = e.clientY;
      d.samples.push({ t: performance.now(), x: e.clientX, y: e.clientY });
      d.samples = d.samples.filter((s) => performance.now() - s.t < 120);
      cam.current.x -= dx;
      cam.current.y -= dy;
      cam.current.vx = -dx * 60;
      cam.current.vy = -dy * 60;
      paint();
    },
    onPointerUp: (e: PointerEvent) => {
      const d = drag.current;
      if (!d || d.id !== e.pointerId) return;
      const now = performance.now();
      const first = d.samples.find((s) => now - s.t <= 90) ?? d.samples[0] ?? { t: now, x: e.clientX, y: e.clientY };
      const dt = Math.max(16, now - first.t) / 1000;
      if (!live.current.reduced && d.moved) {
        cam.current.vx = -(e.clientX - first.x) / dt;
        cam.current.vy = -(e.clientY - first.y) / dt;
      }
      const wasDrag = d.moved;
      drag.current = null;
      live.current.setGrabbing(false);
      if (wasDrag) {
        const suppress = (ev: Event) => { ev.stopPropagation(); ev.preventDefault(); };
        live.current.rootRef.current?.addEventListener("click", suppress, { capture: true, once: true });
      }
      kick();
    },
    onPointerCancel: () => {
      drag.current = null;
      live.current.setGrabbing(false);
    },
  };

  return { cam, paint, glideTo, handlers };
}
