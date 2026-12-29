import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { clampWindow, rubber, snap, stepSpring, type Domain, type Spring } from "./engine";
import type { WindowRangeValue } from "./types";
export type Part = "start" | "body" | "end";
interface Options {
  data: readonly number[];
  value?: WindowRangeValue;
  defaultValue?: WindowRangeValue;
  domain: Domain;
  largeStep: number;
  disabled: boolean;
  onValueChange?: (v: WindowRangeValue) => void;
  onValueCommit?: (v: WindowRangeValue) => void;
}
export function useWindowRange(o: Options) {
  const reduced = useReducedMotion() ?? false;
  const d = o.domain;
  const initial = clampWindow(o.value ?? o.defaultValue ?? [d.max - (d.max - d.min) / 4, d.max], d);
  const [, setTarget] = useState<WindowRangeValue>(initial);
  const [frame, setFrame] = useState<WindowRangeValue>(initial);
  const [width, setWidth] = useState(0);
  const [rtl, setRtl] = useState(false);
  const [dragging, setDragging] = useState<Part | null>(null);
  const [rollDir, setRollDir] = useState<1 | -1>(1);

  const plotRef = useRef<HTMLDivElement>(null);
  const partRefs = useRef<Record<Part, HTMLDivElement | null>>({ start: null, body: null, end: null });

  const springs = useRef<{ s: Spring; e: Spring }>({ s: { x: initial[0], v: 0 }, e: { x: initial[1], v: 0 } });
  const state = useRef({ target: initial, emitted: initial, pendingCommit: false, raf: 0, last: 0, stiffness: 110, history: new Set<string>() });
  const morph = useRef<{ shown: number[]; goal: readonly number[] }>({ shown: [...o.data], goal: o.data });
  const [shownData, setShownData] = useState<readonly number[]>(o.data);
  const cb = useRef(o);
  cb.current = o;

  const emit = useCallback((v: WindowRangeValue) => {
    const st = state.current;
    if (v[0] !== st.emitted[0] || v[1] !== st.emitted[1]) {
      st.emitted = v;
      st.history.add(v.join(","));
      cb.current.onValueChange?.(v);
    }
  }, []);

  const loop = useCallback(() => {
    const st = state.current;
    if (st.raf) return;
    st.last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - st.last) / 1000, 0.25);
      st.last = now;
      const sp = springs.current;
      let done = false;
      for (let t = 0; t < dt; t += 1 / 240) {
        const h = Math.min(1 / 240, dt - t);
        done = stepSpring(sp.s, st.target[0], st.stiffness, h);
        done = stepSpring(sp.e, st.target[1], st.stiffness, h) && done;
      }
      // Morph the chart toward new data in the same loop.
      const m = morph.current;
      let morphing = false;
      if (m.shown.length === m.goal.length) {
        for (let i = 0; i < m.shown.length; i++) {
          const diff = m.goal[i]! - m.shown[i]!;
          if (Math.abs(diff) > Math.max(0.01, Math.abs(m.goal[i]!) * 0.0005)) {
            m.shown[i]! += diff * Math.min(1, dt * 7);
            morphing = true;
          } else m.shown[i] = m.goal[i]!;
        }
        if (morphing) setShownData([...m.shown]);
      }
      if (done) { sp.s.x = st.target[0]; sp.e.x = st.target[1]; sp.s.v = sp.e.v = 0; }
      setFrame([sp.s.x, sp.e.x]);
      emit(clampWindow([sp.s.x, sp.e.x], cb.current.domain));
      if (!done || morphing) st.raf = requestAnimationFrame(tick);
      else {
        st.raf = 0;
        st.history.clear();
        if (st.pendingCommit) {
          st.pendingCommit = false;
          cb.current.onValueCommit?.(st.target);
        }
      }
    };
    st.raf = requestAnimationFrame(tick);
  }, [emit]);

  const glideTo = useCallback((next: WindowRangeValue, stiffness = 110, commit = false) => {
    const st = state.current;
    const clamped = clampWindow(next, cb.current.domain);
    setRollDir(clamped[0] + clamped[1] >= st.target[0] + st.target[1] ? 1 : -1);
    st.target = clamped;
    st.stiffness = stiffness;
    if (commit) st.pendingCommit = true;
    setTarget(clamped);
    if (reduced) {
      springs.current.s.x = clamped[0]; springs.current.e.x = clamped[1];
      setFrame(clamped);
      emit(clamped);
      if (st.pendingCommit) { st.pendingCommit = false; cb.current.onValueCommit?.(clamped); }
      return;
    }
    loop();
  }, [emit, loop, reduced]);

  const controlled = o.value;
  useEffect(() => {
    const st = state.current;
    const echo = controlled && (st.history.has(controlled.join(",")) ||
      (controlled[0] === st.target[0] && controlled[1] === st.target[1]));
    if (controlled && !echo) glideTo(controlled, 130);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [controlled?.[0], controlled?.[1]]);

  useEffect(() => {
    if (morph.current.goal !== o.data) {
      morph.current.goal = o.data;
      if (reduced || morph.current.shown.length !== o.data.length) {
        morph.current.shown = [...o.data];
        setShownData(o.data);
      } else loop();
    }
  }, [o.data, loop, reduced]);

  useEffect(() => {
    const el = plotRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      setWidth(el.clientWidth);
      setRtl(getComputedStyle(el).direction === "rtl");
    });
    ro.observe(el);
    return () => { ro.disconnect(); cancelAnimationFrame(state.current.raf); };
  }, []);

  const valueAt = useCallback((clientX: number, rect: DOMRect) => {
    const x = rtl ? rect.right - clientX - 12 : clientX - rect.left - 12;
    return d.min + (x / (rect.width - 24)) * (d.max - d.min);
  }, [d.min, d.max, rtl]);

  const onPointerDown = (e: React.PointerEvent) => {
    if (o.disabled || e.button !== 0) return;
    const rect = plotRef.current!.getBoundingClientRect();
    const inner = rect.width - 24;
    const px = (v: number) => 12 + ((v - d.min) / (d.max - d.min)) * inner;
    const x = rtl ? rect.right - e.clientX : e.clientX - rect.left;
    const [s, en] = state.current.target;
    let part: Part = Math.abs(x - px(s)) <= 14 ? "start" : Math.abs(x - px(en)) <= 14 ? "end" : x > px(s) && x < px(en) ? "body" : "body";
    if (x < px(s) - 14 || x > px(en) + 14) {
      const center = valueAt(e.clientX, rect);
      const span = en - s;
      glideTo([center - span / 2, center + span / 2], 80, true);
      part = "body";
    }
    partRefs.current[part]?.focus({ preventScroll: true });
    setDragging(part);
    const startX = e.clientX;
    const startVal = [...state.current.target] as WindowRangeValue;
    const samples: { x: number; t: number }[] = [{ x: e.clientX, t: performance.now() }];
    const move = (ev: PointerEvent) => {
      samples.push({ x: ev.clientX, t: performance.now() });
      while (samples.length > 2 && ev.timeStamp - samples[0]!.t > 120) samples.shift();
      const delta = ((rtl ? startX - ev.clientX : ev.clientX - startX) / inner) * (d.max - d.min);
      const sp = springs.current;
      if (part === "start") {
        const raw = startVal[0] + delta;
        sp.s.x = rubber(raw, Math.max(d.min, startVal[1] - d.maxSpan), startVal[1] - d.minSpan);
        sp.e.x = startVal[1];
        state.current.target = clampWindow([raw, startVal[1]], d);
      } else if (part === "end") {
        const raw = startVal[1] + delta;
        sp.e.x = rubber(raw, startVal[0] + d.minSpan, Math.min(d.max, startVal[0] + d.maxSpan));
        sp.s.x = startVal[0];
        state.current.target = clampWindow([startVal[0], raw], d);
      } else {
        const span = startVal[1] - startVal[0];
        const raw = startVal[0] + delta;
        const shown = rubber(raw, d.min, d.max - span);
        sp.s.x = shown;
        sp.e.x = shown + span;
        state.current.target = clampWindow([raw, raw + span], d);
      }
      sp.s.v = sp.e.v = 0;
      setTarget(state.current.target);
      setFrame([sp.s.x, sp.e.x]);
      emit(state.current.target);
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      setDragging(null);
      const first = samples[0]!;
      const lastS = samples[samples.length - 1]!;
      const dt = Math.max((lastS.t - first.t) / 1000, 0.001);
      const vel = (((rtl ? first.x - lastS.x : lastS.x - first.x) / inner) * (d.max - d.min)) / dt;
      const t = state.current.target;
      if (part === "body" && !reduced && Math.abs(vel) > 4) {
        const span = t[1] - t[0];
        const landing = snap(t[0] + vel * 0.24, d);
        springs.current.s.v = vel;
        springs.current.e.v = vel;
        glideTo([landing, landing + span], 55, true);
      } else {
        glideTo(t, 160, true);
      }
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  const onKeyDown = (part: Part) => (e: React.KeyboardEvent) => {
    if (o.disabled) return;
    const [s, en] = state.current.target;
    const span = en - s;
    const big = e.shiftKey || e.key.startsWith("Page");
    let dir = 0;
    if (e.key === "ArrowRight" || e.key === "ArrowUp" || e.key === "PageUp") dir = 1;
    if (e.key === "ArrowLeft" || e.key === "ArrowDown" || e.key === "PageDown") dir = -1;
    if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && rtl) dir = -dir;
    let next: WindowRangeValue | null = null;
    if (dir) {
      const amt = dir * (big ? o.largeStep : d.step);
      next = part === "start" ? [s + amt, en] : part === "end" ? [s, en + amt] : [s + amt, en + amt];
    } else if (e.key === "Home") {
      next = part === "end" ? [s, s + d.minSpan] : [d.min, part === "body" ? d.min + span : en];
    } else if (e.key === "End") {
      next = part === "start" ? [en - d.minSpan, en] : [part === "body" ? d.max - span : s, d.max];
    }
    if (!next) return;
    e.preventDefault();
    const clamped = clampWindow(next, d);
    if (clamped[0] === s && clamped[1] === en && dir && !reduced) {
      springs.current.s.v += dir * span * 1.4;
      springs.current.e.v += dir * span * 1.4;
      state.current.stiffness = 220;
      loop();
      return;
    }
    glideTo(clamped, 140, true);
  };

  return {
    frame, width, rtl, dragging, rollDir, shownData, reduced,
    plotRef, partRefs, onPointerDown, onKeyDown,
    snapped: clampWindow(frame, d),
    hover: dragging !== null,
  };
}
