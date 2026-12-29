import {
  useCallback, useEffect, useRef, useState,
  type KeyboardEvent, type PointerEvent,
} from "react";
import { clamp, rubber, spring, step } from "./engine";
import { paintSlide, type Phase } from "./paint";

export interface UseSlideOptions {
  confirmedLabel: string;
  pendingLabel: string;
  errorLabel: string;
  onConfirm?: () => void | Promise<unknown>;
  threshold: number;
  resetAfter?: number;
  hint: boolean;
  disabled: boolean;
  reduced: boolean | null;
}

export function useSlide(opts: UseSlideOptions) {
  const { confirmedLabel, pendingLabel, errorLabel, onConfirm,
    threshold, resetAfter, hint, disabled, reduced } = opts;
  const [phase, setPhase] = useState<Phase>("idle");
  const [width, setWidth] = useState(0);
  const [announcement, setAnnouncement] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const refs = useRef<Record<string, SVGElement | null>>({});
  const state = useRef({
    x: spring(0, 420, 34), tail: spring(0, 130, 24),
    swell: spring(0, 280, 15), collapse: spring(0, 190, 27),
    morph: spring(0, 210, 29), spin: 0, dragging: false,
    holding: false, touched: false, rtl: false, raf: 0, last: 0,
  });
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const height = width > 0 && width < 360 ? 56 : 64;
  const max = Math.max(0, width - height);
  const busy = phase === "pending" || phase === "success";

  const paint = useCallback(() => {
    if (rootRef.current) state.current.rtl =
      getComputedStyle(rootRef.current).direction === "rtl";
    paintSlide(refs.current, state.current, width, height, max,
      phaseRef.current, rootRef.current);
  }, [width, height, max]);

  const loop = useCallback(() => {
    const s = state.current;
    if (s.raf) return;
    s.last = performance.now();
    const tick = (now: number) => {
      const dt = clamp((now - s.last) / 1000, 0.001, 0.033);
      s.last = now;
      if (phaseRef.current === "pending") s.spin = (s.spin + dt * 320) % 360;
      s.tail.target = s.x.value;
      const moving = [s.x, s.tail, s.swell, s.collapse, s.morph]
        .map((sp) => step(sp, dt))
        .some(Boolean);
      paint();
      s.raf = moving || phaseRef.current === "pending"
        ? requestAnimationFrame(tick) : 0;
    };
    s.raf = requestAnimationFrame(tick);
  }, [paint]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    state.current.rtl = getComputedStyle(root).direction === "rtl";
    const ro = new ResizeObserver(() => setWidth(root.clientWidth));
    ro.observe(root);
    setWidth(root.clientWidth);
    return () => ro.disconnect();
  }, []);

  useEffect(() => { paint(); }, [paint, phase]);

  useEffect(() => {
    if (!hint || reduced || disabled || phase !== "idle") return;
    const id = window.setInterval(() => {
      const s = state.current;
      if (s.touched || s.dragging || phaseRef.current !== "idle") return;
      s.x.target = 16;
      loop();
      window.setTimeout(() => {
        if (!s.dragging && phaseRef.current === "idle") {
          s.x.target = 0;
          loop();
        }
      }, 420);
    }, 4200);
    return () => window.clearInterval(id);
  }, [hint, reduced, disabled, phase, loop]);

  const settle = useCallback((value: number) => {
    const s = state.current;
    s.x.target = value;
    if (reduced) {
      s.x.value = value;
      s.tail.value = value;
      s.x.velocity = 0;
      s.tail.velocity = 0;
      paint();
    } else {
      loop();
    }
  }, [loop, paint, reduced]);

  const succeed = useCallback(() => {
    setPhase("success");
    setAnnouncement(confirmedLabel);
    state.current.morph.target = 1;
    if (reduced) state.current.morph.value = 1;
    loop();
  }, [confirmedLabel, loop, reduced]);

  const confirm = useCallback(() => {
    const s = state.current;
    s.touched = true;
    s.dragging = false;
    s.holding = false;
    s.swell.target = 0;
    settle(max);
    s.collapse.target = 1;
    if (reduced) s.collapse.value = 1;
    let result: void | Promise<unknown>;
    try {
      result = onConfirm?.();
    } catch {
      result = Promise.reject(new Error("confirm failed"));
    }
    if (result && typeof result.then === "function") {
      setPhase("pending");
      setAnnouncement(pendingLabel);
      loop();
      result.then(succeed, () => {
        setPhase("error");
        setAnnouncement(errorLabel);
        state.current.collapse.target = 0;
        state.current.morph.target = 0;
        if (reduced) state.current.collapse.value = 0;
        settle(0);
        loop();
      });
    } else {
      succeed();
    }
  }, [errorLabel, loop, max, onConfirm, pendingLabel, reduced, settle, succeed]);

  useEffect(() => {
    if (phase !== "success" || resetAfter === undefined) return;
    const id = window.setTimeout(() => {
      const s = state.current;
      s.collapse.target = 0;
      s.morph.target = 0;
      if (reduced) { s.collapse.value = 0; s.morph.value = 0; }
      setPhase("idle");
      setAnnouncement("");
      settle(0);
      loop();
    }, resetAfter);
    return () => window.clearTimeout(id);
  }, [loop, phase, reduced, resetAfter, settle]);

  const progressFromPointer = (e: PointerEvent) => {
    const rect = rootRef.current!.getBoundingClientRect();
    const logical = state.current.rtl
      ? rect.right - e.clientX
      : e.clientX - rect.left;
    return logical - (5 + (height - 10) / 2);
  };

  const onPointerDown = (e: PointerEvent) => {
    if (disabled || busy || e.button !== 0) return;
    const s = state.current;
    s.touched = true;
    s.dragging = true;
    s.swell.target = reduced ? 0 : 1;
    rootRef.current?.setPointerCapture(e.pointerId);
    s.x.target = rubber(progressFromPointer(e), max);
    if (reduced) { s.x.value = s.x.target; s.tail.value = s.x.target; }
    loop();
  };
  const onPointerMove = (e: PointerEvent) => {
    const s = state.current;
    if (!s.dragging) return;
    s.x.target = rubber(progressFromPointer(e), max);
    if (reduced) { s.x.value = s.x.target; s.tail.value = s.x.target; paint(); }
    loop();
  };
  const endDrag = () => {
    const s = state.current;
    if (!s.dragging) return;
    s.dragging = false;
    s.swell.target = 0;
    if (max > 0 && s.x.target / max >= threshold) confirm();
    else settle(0);
    loop();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (disabled || busy) return;
    const s = state.current;
    const dirSign = s.rtl ? -1 : 1;
    const move = (delta: number) => {
      s.touched = true;
      settle(clamp(s.x.target + delta, 0, max));
    };
    switch (e.key) {
      case "ArrowRight": e.preventDefault(); move(dirSign * max * 0.1); break;
      case "ArrowLeft": e.preventDefault(); move(-dirSign * max * 0.1); break;
      case "PageUp": e.preventDefault(); move(max * 0.25); break;
      case "PageDown": e.preventDefault(); move(-max * 0.25); break;
      case "Home": e.preventDefault(); s.touched = true; settle(0); break;
      case "End": e.preventDefault(); confirm(); break;
      case " ":
      case "Enter":
        e.preventDefault();
        if (!e.repeat) {
          s.touched = true;
          s.holding = true;
          s.swell.target = reduced ? 0 : 1;
          settle(max);
          const check = window.setInterval(() => {
            if (!s.holding) { window.clearInterval(check); return; }
            if (s.x.value >= max * threshold) {
              window.clearInterval(check);
              confirm();
            }
          }, 50);
        }
        break;
    }
  };
  const onKeyUp = (e: KeyboardEvent) => {
    const s = state.current;
    if ((e.key === " " || e.key === "Enter") && s.holding) {
      s.holding = false;
      s.swell.target = 0;
      if (phaseRef.current !== "pending" && phaseRef.current !== "success") {
        settle(0);
      }
      loop();
    }
  };

  return { phase, width, height, busy, announcement, rootRef, refs,
    onPointerDown, onPointerMove, endDrag, onKeyDown, onKeyUp };
}
