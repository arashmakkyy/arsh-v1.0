import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import { addDays, applyIndices, buildReels, startOfDay, summarize, type ReelConfig, type ReelDef } from "./dates";
import { emptyNodes, paintReel, type ReelNodes } from "./reel";
import { DEFAULT_LABELS, type DateReelProps } from "./types";
interface ReelState { pos: number; vel: number; target: number; delayUntil: number; dragging: boolean }
interface DragState { id: string; startY: number; startPos: number; lastY: number; lastT: number; vel: number; moved: boolean }
export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const norm = (def: ReelDef, i: number) =>
  def.wrap ? ((i % def.count) + def.count) % def.count : clamp(i, 0, def.count - 1);
const nearest = (def: ReelDef, from: number, index: number) =>
  def.wrap ? index + def.count * Math.round((from - index) / def.count) : clamp(index, 0, def.count - 1);
export function useReelEngine(props: DateReelProps, instant: boolean, onRest: () => void) {
  const { mode = "datetime", value, defaultValue, onChange, minuteStep = 5, hourCycle = 12, locale = "en-US", intro = true, speed = 1 } = props;
  const labels = useMemo(() => ({ ...DEFAULT_LABELS, ...props.labels }), [props.labels]);
  const initial = useMemo(() => value ?? defaultValue ?? new Date(2026, 8, 24, 9, 30), []); // eslint-disable-line react-hooks/exhaustive-deps
  const today = useMemo(() => startOfDay(props.today ?? initial), [props.today, initial]);
  const cfg: ReelConfig = useMemo(() => {
    const span = mode === "date" ? { min: -36500, max: 3650 } : { min: -30, max: 365 };
    return {
      mode, locale, labels, today, minuteStep, hourCycle,
      minDate: startOfDay(props.minDate ?? addDays(today, span.min)),
      maxDate: startOfDay(props.maxDate ?? addDays(today, span.max)),
    };
  }, [mode, locale, labels, today, minuteStep, hourCycle, props.minDate, props.maxDate]);
  const defs = useMemo(() => buildReels(cfg), [cfg]);
  const [display, setDisplay] = useState(initial);
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const committedRef = useRef(initial);
  const internalRef = useRef(true);
  const dragRef = useRef<DragState | null>(null);
  const typeRef = useRef({ buffer: "", at: 0 });
  const rafRef = useRef(0);
  const lastTickRef = useRef(0);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const nodesRef = useRef<Record<string, ReelNodes>>({});
  const statesRef = useRef<Record<string, ReelState>>({});
  if (Object.keys(statesRef.current).length === 0) {
    defs.forEach((def, i) => {
      const target = def.indexOf(initial);
      const offset = intro && !instant ? (def.id === "period" ? 1 : 3 + i) : 0;
      statesRef.current[def.id] = { pos: target - offset, vel: 0, target, delayUntil: Infinity, dragging: false };
      nodesRef.current[def.id] = emptyNodes();
    });
  }
  const paintAll = useCallback(() => {
    for (const def of defs) {
      const st = statesRef.current[def.id];
      const nodes = nodesRef.current[def.id];
      if (st && nodes) paintReel(def, nodes, st.pos, committedRef.current);
    }
  }, [defs]);
  const currentIndices = useCallback(() => {
    const indices: Record<string, number> = {};
    for (const def of defs) indices[def.id] = norm(def, Math.round(statesRef.current[def.id]?.pos ?? 0));
    return indices;
  }, [defs]);
  const showCurrent = useCallback(() => {
    const shown = applyIndices(committedRef.current, defs, currentIndices());
    setDisplay((prev) => (prev.getTime() === shown.getTime() ? prev : shown));
  }, [currentIndices, defs]);
  const ensureLoopRef = useRef<() => void>(() => {});
  const finishIfRest = useCallback(() => {
    const resting = defs.every((def) => {
      const st = statesRef.current[def.id];
      return st && !st.dragging && st.pos === st.target && st.vel === 0;
    });
    if (!resting) return;
    const indices = currentIndices();
    const dateDef = defs.find((d) => d.id === "date");
    if (dateDef?.invalid?.(indices.date ?? 0, committedRef.current)) {
      const st = statesRef.current.date;
      if (st) { st.target = st.pos - 1; ensureLoopRef.current(); }
      return;
    }
    const next = applyIndices(committedRef.current, defs, indices);
    setDisplay(next);
    if (next.getTime() !== committedRef.current.getTime()) {
      committedRef.current = next;
      onRest();
      setAnnouncement(summarize(next, cfg).sentence);
      if (internalRef.current) onChange?.(next);
    }
    internalRef.current = true;
  }, [cfg, currentIndices, defs, onChange, onRest]);
  const tick = useCallback((now: number) => {
    rafRef.current = 0;
    const dt = clamp((now - lastTickRef.current) / 1000 || 0.016, 0.001, 0.032);
    lastTickRef.current = now;
    let active = false;
    for (const def of defs) {
      const st = statesRef.current[def.id];
      if (!st || st.dragging) continue;
      if (now < st.delayUntil) { active = true; continue; }
      if (instant) { st.pos = st.target; st.vel = 0; continue; }
      const dist = st.target - st.pos;
      if (Math.abs(dist) < 0.001 && Math.abs(st.vel) < 0.02) { st.pos = st.target; st.vel = 0; continue; }
      active = true;
      const k = (Math.abs(dist) > 2.5 ? 55 : 125) * speed * speed;
      st.vel = clamp(st.vel + (k * dist - 2 * Math.sqrt(k) * 0.92 * st.vel) * dt, -20 * speed, 20 * speed);
      st.pos += st.vel * dt;
      if (!def.wrap) st.pos = clamp(st.pos, -0.6, def.count - 0.4);
    }
    paintAll();
    showCurrent();
    if (active) ensureLoopRef.current();
    else finishIfRest();
  }, [defs, finishIfRest, instant, paintAll, showCurrent, speed]);
  ensureLoopRef.current = () => {
    if (!rafRef.current) rafRef.current = requestAnimationFrame(tick);
  };
  const ensureLoop = useCallback(() => ensureLoopRef.current(), []);
  const spinTo = useCallback((next: Date, stagger = true) => {
    defs.forEach((def, i) => {
      const st = statesRef.current[def.id];
      if (!st) return;
      st.target = nearest(def, st.pos, def.indexOf(next));
      st.delayUntil = stagger && !instant ? performance.now() + (i * 70) / speed : 0;
    });
    ensureLoopRef.current();
  }, [defs, instant, speed]);
  useEffect(() => { paintAll(); }, [paintAll]);
  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);
  useEffect(() => {
    if (!intro || instant || !rootRef.current) return;
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      defs.forEach((def, i) => {
        const st = statesRef.current[def.id];
        if (st && st.delayUntil === Infinity) st.delayUntil = performance.now() + (i * 90) / speed;
      });
      ensureLoopRef.current();
      io.disconnect();
    }, { threshold: 0.25 });
    io.observe(rootRef.current);
    return () => io.disconnect();
  }, [defs, instant, intro, speed]);
  useEffect(() => {
    if (value && value.getTime() !== committedRef.current.getTime()) {
      internalRef.current = false;
      spinTo(value);
    }
  }, [value, spinTo]);
  const stepReel = (def: ReelDef, delta: number) => {
    const st = statesRef.current[def.id];
    if (!st) return;
    st.delayUntil = 0;
    st.target = nearest(def, st.pos, norm(def, Math.round(st.target) + delta));
    ensureLoop();
  };
  const handlersFor = (def: ReelDef) => ({
    onFocus: () => setFocusedId(def.id),
    onBlur: () => setFocusedId((id) => (id === def.id ? null : id)),
    onPointerDown: (e: PointerEvent<HTMLDivElement>) => {
      const st = statesRef.current[def.id];
      if (!st) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      e.currentTarget.focus({ preventScroll: true });
      st.dragging = true;
      st.delayUntil = 0;
      st.vel = 0;
      dragRef.current = { id: def.id, startY: e.clientY, startPos: st.pos, lastY: e.clientY, lastT: performance.now(), vel: 0, moved: false };
    },
    onPointerMove: (e: PointerEvent<HTMLDivElement>) => {
      const drag = dragRef.current;
      const st = statesRef.current[def.id];
      const nodes = nodesRef.current[def.id];
      if (!drag || drag.id !== def.id || !st || !nodes?.root) return;
      const row = nodes.root.clientHeight / 5.6;
      const now = performance.now();
      const dy = e.clientY - drag.startY;
      if (Math.abs(dy) > 3) drag.moved = true;
      let pos = drag.startPos - dy / row;
      if (!def.wrap) {
        if (pos < 0) pos = -Math.min(0.55, -pos * 0.32);
        if (pos > def.count - 1) pos = def.count - 1 + Math.min(0.55, (pos - def.count + 1) * 0.32);
      }
      const dt = Math.max(1, now - drag.lastT) / 1000;
      drag.vel = drag.vel * 0.65 + ((-(e.clientY - drag.lastY) / row) / dt) * 0.35;
      drag.lastY = e.clientY;
      drag.lastT = now;
      st.pos = pos;
      paintAll();
      showCurrent();
    },
    onPointerUp: (e: PointerEvent<HTMLDivElement>) => {
      const drag = dragRef.current;
      const st = statesRef.current[def.id];
      const nodes = nodesRef.current[def.id];
      if (!drag || drag.id !== def.id || !st) return;
      dragRef.current = null;
      st.dragging = false;
      if (!drag.moved && nodes?.root) {
        const rect = nodes.root.getBoundingClientRect();
        const offset = Math.round((e.clientY - (rect.top + rect.height / 2)) / (rect.height / 5.6));
        st.target = nearest(def, st.pos, norm(def, Math.round(st.pos) + offset));
      } else {
        const stale = Math.exp(-Math.max(0, performance.now() - drag.lastT) / 110);
        const vel = instant ? 0 : clamp(drag.vel * stale, -10 * speed, 10 * speed);
        st.vel = vel;
        st.target = nearest(def, st.pos, norm(def, Math.round(st.pos + vel * 0.16)));
      }
      ensureLoop();
    },
    onWheel: (deltaY: number) => {
      const st = statesRef.current[def.id];
      if (!st) return;
      st.delayUntil = 0;
      const steps = clamp(Math.round(deltaY / 55), -6, 6) || Math.sign(deltaY);
      st.target = nearest(def, st.pos, norm(def, Math.round(st.target) + steps));
      ensureLoop();
    },
    onKeyDown: (e: KeyboardEvent<HTMLDivElement>) => {
      const st = statesRef.current[def.id];
      if (!st) return;
      const idx = defs.findIndex((d) => d.id === def.id);
      const rtl = rootRef.current && getComputedStyle(rootRef.current).direction === "rtl";
      if (e.key === "ArrowDown") { e.preventDefault(); stepReel(def, 1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); stepReel(def, -1); }
      else if (e.key === "PageDown") { e.preventDefault(); stepReel(def, def.pageStep); }
      else if (e.key === "PageUp") { e.preventDefault(); stepReel(def, -def.pageStep); }
      else if (e.key === "Home") { e.preventDefault(); st.delayUntil = 0; st.target = nearest(def, st.pos, 0); ensureLoop(); }
      else if (e.key === "End") { e.preventDefault(); st.delayUntil = 0; st.target = nearest(def, st.pos, def.count - 1); ensureLoop(); }
      else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        const dir = (e.key === "ArrowRight" ? 1 : -1) * (rtl ? -1 : 1);
        const next = defs[clamp(idx + dir, 0, defs.length - 1)];
        if (next) nodesRef.current[next.id]?.root?.focus();
      } else if (/^[a-z0-9]$/i.test(e.key)) {
        const now = performance.now();
        const buffer = now - typeRef.current.at < 900 ? typeRef.current.buffer + e.key : e.key;
        typeRef.current = { buffer, at: now };
        const lower = buffer.toLowerCase();
        const matches = Array.from({ length: def.count }, (_, i) => i).filter((i) => {
          const text = def.format(i).toLowerCase();
          return text.startsWith(lower) || text.replace(/^0+/, "") === lower.replace(/^0+/, "");
        });
        if (matches.length) {
          const current = norm(def, Math.round(st.pos));
          st.delayUntil = 0;
          st.target = nearest(def, st.pos, matches.find((i) => i >= current) ?? matches[0] ?? current);
          ensureLoop();
        }
      }
    },
  });
  return { cfg, defs, labels, today, display, focusedId, announcement, setAnnouncement, committedRef, rootRef, nodesRef, currentIndices, handlersFor, spinTo };
}
