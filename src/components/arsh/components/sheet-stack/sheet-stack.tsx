import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { DEFAULT_LABELS, SheetStackContext } from "./context";
import type { SheetDef, SheetMode, SheetStackLabels } from "./context";
import { SheetPanel } from "./panel";

export interface SheetStackProps {
  children: ReactNode;
  stack?: string[];
  defaultStack?: string[];
  onStackChange?: (stack: string[]) => void;
  mode?: "auto" | "sheet" | "dialog";
  breakpoint?: number;
  contained?: boolean;
  labels?: Partial<SheetStackLabels>;
}

export function SheetStack({
  children,
  stack: controlled,
  defaultStack = [],
  onStackChange,
  mode = "auto",
  breakpoint = 640,
  contained = false,
  labels: labelOverrides,
}: SheetStackProps) {
  const [internal, setInternal] = useState<string[]>(defaultStack);
  const stack = controlled ?? internal;
  const [defs, setDefs] = useState<ReadonlyMap<string, SheetDef>>(new Map());
  const [heights, setHeights] = useState<Record<string, number>>({});
  const [layer, setLayer] = useState({ width: 0, height: 0 });
  const layerRef = useRef<HTMLDivElement | null>(null);
  const panelEls = useRef(new Map<string, HTMLDivElement>());
  const openers = useRef(new Map<string, HTMLElement | null>());
  const prevStack = useRef<string[]>([]);
  const dragY = useMotionValue(0);
  const reduced = useReducedMotion();
  const labels = useMemo(() => ({ ...DEFAULT_LABELS, ...labelOverrides }), [labelOverrides]);

  const resolvedMode: SheetMode = mode === "auto" ? (layer.width >= breakpoint ? "dialog" : "sheet") : mode;

  const setStack = useCallback(
    (next: string[]) => {
      if (controlled === undefined) setInternal(next);
      onStackChange?.(next);
    },
    [controlled, onStackChange],
  );

  const push = useCallback(
    (id: string) => {
      const at = stack.indexOf(id);
      if (at >= 0) {
        setStack(stack.slice(0, at + 1));
        return;
      }
      openers.current.set(id, document.activeElement as HTMLElement | null);
      setStack([...stack, id]);
    },
    [stack, setStack],
  );
  const pop = useCallback(() => setStack(stack.slice(0, -1)), [stack, setStack]);
  const popTo = useCallback(
    (id: string) => {
      const at = stack.indexOf(id);
      if (at >= 0) setStack(stack.slice(0, at + 1));
    },
    [stack, setStack],
  );
  const close = useCallback(() => setStack([]), [setStack]);

  const register = useCallback((def: SheetDef) => {
    setDefs((prev) => {
      if (prev.get(def.id) === def) return prev;
      const next = new Map(prev);
      next.set(def.id, def);
      return next;
    });
  }, []);
  const unregister = useCallback((id: string) => {
    setDefs((prev) => {
      if (!prev.has(id)) return prev;
      const next = new Map(prev);
      next.delete(id);
      return next;
    });
  }, []);
  const onHeight = useCallback((id: string, height: number) => {
    setHeights((prev) => (Math.abs((prev[id] ?? 0) - height) < 0.5 ? prev : { ...prev, [id]: height }));
  }, []);
  const panelEl = useCallback((id: string, el: HTMLDivElement | null) => {
    if (el) panelEls.current.set(id, el);
    else panelEls.current.delete(id);
  }, []);

  useLayoutEffect(() => {
    const el = layerRef.current;
    if (!el) return;
    const measure = () => setLayer({ width: el.clientWidth, height: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Focus: into the new top sheet on push; back to the opener on pop.
  useEffect(() => {
    const prev = prevStack.current;
    prevStack.current = stack;
    if (stack.length > prev.length) {
      const top = stack[stack.length - 1];
      requestAnimationFrame(() => panelEls.current.get(top ?? "")?.focus({ preventScroll: true }));
    } else if (stack.length < prev.length) {
      const removed = prev[prev.length - 1];
      const opener = removed ? openers.current.get(removed) : null;
      if (stack.length === 0 && opener?.isConnected) opener.focus({ preventScroll: true });
      else {
        const top = stack[stack.length - 1];
        requestAnimationFrame(() => panelEls.current.get(top ?? "")?.focus({ preventScroll: true }));
      }
    }
  }, [stack]);

  useEffect(() => {
    if (stack.length === 0) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        pop();
      } else if (event.key === "Tab") {
        const top = panelEls.current.get(stack[stack.length - 1] ?? "");
        if (!top) return;
        const focusables = [...top.querySelectorAll<HTMLElement>(
          "button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), a[href], [tabindex]:not([tabindex='-1'])",
        )].filter((el) => el.offsetParent !== null || el === document.activeElement);
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && (document.activeElement === first || document.activeElement === top)) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, [stack, pop]);

  useEffect(() => {
    if (contained || stack.length === 0) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [contained, stack.length]);

  const value = useMemo(
    () => ({ stack, push, pop, popTo, close, register, unregister, mode: resolvedMode, layerHeight: layer.height, dragY, labels }),
    [stack, push, pop, popTo, close, register, unregister, resolvedMode, layer.height, dragY, labels],
  );

  const topId = stack[stack.length - 1];
  const topHeight = topId ? (heights[topId] ?? 0) : 0;

  return (
    <SheetStackContext.Provider value={value}>
      {children}
      <div
        ref={layerRef}
        className={`${contained ? "absolute" : "fixed"} inset-0 z-50 overflow-hidden rounded-[inherit] ${
          stack.length === 0 ? "pointer-events-none" : ""
        }`}
      >
        <AnimatePresence>
          {stack.length > 0 ? (
            <motion.div
              key="scrim"
              aria-hidden
              className="absolute inset-0 bg-black/35 dark:bg-black/40"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={pickTransition(reduced, { duration: motionTokens.duration.standard, ease: motionTokens.ease.standard })}
              onClick={pop}
            />
          ) : null}
        </AnimatePresence>
        <AnimatePresence>
          {stack.map((id, index) => {
            const def = defs.get(id);
            if (!def) return null;
            const parent = index > 0 ? defs.get(stack[index - 1] ?? "") : undefined;
            return (
              <SheetPanel
                key={id}
                def={def}
                index={index}
                depth={stack.length - 1 - index}
                isTop={index === stack.length - 1}
                stackLength={stack.length}
                parentLabel={parent ? (parent.backLabel ?? parent.title) : undefined}
                mode={resolvedMode}
                layerHeight={layer.height}
                topHeight={topHeight}
                dragY={dragY}
                labels={labels}
                onPop={pop}
                onClose={close}
                onHeight={onHeight}
                panelEl={panelEl}
              />
            );
          })}
        </AnimatePresence>
      </div>
    </SheetStackContext.Provider>
  );
}

