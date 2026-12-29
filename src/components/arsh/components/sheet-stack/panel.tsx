import { useEffect, useRef } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { ChevronLeft, X } from "lucide-react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import type { SheetDef, SheetMode, SheetStackLabels } from "./context";
import type { MotionValue } from "motion/react";

export interface SheetPanelProps {
  def: SheetDef;
  index: number;
  depth: number;
  isTop: boolean;
  stackLength: number;
  parentLabel?: string;
  mode: SheetMode;
  layerHeight: number;
  topHeight: number;
  dragY: MotionValue<number>;
  labels: SheetStackLabels;
  onPop: () => void;
  onClose: () => void;
  onHeight: (id: string, height: number) => void;
  panelEl: (id: string, el: HTMLDivElement | null) => void;
}

const PEEK = { dialog: 14, sheet: 10 } as const;
const STACK_CAP = { dialog: 398, sheet: 431 } as const;

export function SheetPanel(props: SheetPanelProps) {
  const { def, index, depth, isTop, stackLength, parentLabel, mode, layerHeight, topHeight, dragY, labels } = props;
  const reduced = useReducedMotion();
  const outerRef = useRef<HTMLDivElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const heightRef = useRef(0);
  const dragRef = useRef<{ startY: number; lastY: number; lastT: number; velocity: number; active: boolean } | null>(null);

  const peek = PEEK[mode];
  const cap = Math.max(160, Math.min(STACK_CAP[mode], layerHeight - 32) - peek * index);
  const scaleFor = (d: number) => (reduced ? 1 : 1 - 0.05 * d);
  const offsetFor = (d: number, ownHeight: number) => {
    if (d === 0 || reduced || layerHeight === 0) return 0;
    const topTop = mode === "dialog" ? (layerHeight - topHeight) / 2 : layerHeight - topHeight;
    const naturalTop = mode === "dialog" ? (layerHeight - ownHeight) / 2 : layerHeight - ownHeight;
    return topTop - peek * d - naturalTop;
  };

  const baseY = useMotionValue(0);
  const baseScale = useMotionValue(1);
  const y = useTransform([baseY, dragY], ([base = 0, drag = 0]: number[]) => {
    if (isTop) return base + drag;
    const p = Math.min(1, Math.max(0, drag / 260));
    const shallower = offsetFor(Math.max(0, depth - 1), heightRef.current);
    return base + (shallower - base) * p;
  });
  const scale = useTransform([baseScale, dragY], ([base = 0, drag = 0]: number[]) => {
    if (isTop) return base;
    const p = Math.min(1, Math.max(0, drag / 260));
    return base + (scaleFor(Math.max(0, depth - 1)) - base) * p;
  });

  useEffect(() => {
    const el = outerRef.current;
    if (!el) return;
    const report = () => {
      const h = el.offsetHeight;
      heightRef.current = h;
      props.onHeight(def.id, h);
    };
    report();
    const ro = new ResizeObserver(report);
    ro.observe(el);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [def.id]);

  useEffect(() => {
    const transition = pickTransition(reduced, motionTokens.spring.gentle);
    const a = animate(baseY, offsetFor(depth, heightRef.current), transition);
    const b = animate(baseScale, scaleFor(depth), transition);
    return () => { a.stop(); b.stop(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [depth, mode, layerHeight, topHeight, reduced]);

  const setPanelEl = (el: HTMLDivElement | null) => {
    if (el) el.inert = !isTop;
    props.panelEl(def.id, el);
    const ref = def.panelRef;
    if (typeof ref === "function") ref(el);
    else if (ref && typeof ref === "object") (ref as { current: HTMLDivElement | null }).current = el;
  };

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!isTop || !def.dismissible || reduced || event.button > 0) return;
    const target = event.target as HTMLElement;
    if (target.closest("[data-sheet-no-drag], button, input, textarea, select, a, [role='switch']")) return;
    dragRef.current = { startY: event.clientY, lastY: event.clientY, lastT: performance.now(), velocity: 0, active: false };
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    const dy = event.clientY - drag.startY;
    if (!drag.active) {
      if (Math.abs(dy) < 4) return;
      const body = bodyRef.current;
      if (dy > 0 && body && body.scrollTop > 0 && body.contains(event.target as Node)) { dragRef.current = null; return; }
      drag.active = true;
    }
    const now = performance.now();
    if (now > drag.lastT) drag.velocity = ((event.clientY - drag.lastY) / (now - drag.lastT)) * 1000;
    drag.lastY = event.clientY;
    drag.lastT = now;
    dragY.set(dy > 0 ? dy : dy * 0.08);
  };
  const endDrag = () => {
    const drag = dragRef.current;
    dragRef.current = null;
    if (!drag?.active) return;
    const dy = dragY.get();
    const height = heightRef.current || 1;
    if (dy > height * 0.35 || drag.velocity > 450) {
      dragY.set(0);
      props.onPop();
    } else {
      animate(dragY, 0, motionTokens.spring.gentle);
    }
  };

  const titleId = `sheet-stack-${def.id}-title`;
  const descId = def.description ? `sheet-stack-${def.id}-desc` : undefined;
  const enter = reduced
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : mode === "sheet"
      ? { initial: { y: "105%" }, animate: { y: 0 }, exit: { y: "105%" } }
      : { initial: { y: 24, scale: 0.97, opacity: 0 }, animate: { y: 0, scale: 1, opacity: 1 }, exit: { y: 16, scale: 0.98, opacity: 0 } };

  return (
    <motion.div
      ref={outerRef}
      {...enter}
      transition={pickTransition(reduced, motionTokens.spring.gentle)}
      className={
        mode === "dialog"
          ? "pointer-events-none absolute inset-0 m-auto h-fit w-[min(440px,calc(100%-32px))]"
          : "pointer-events-none absolute inset-x-0 bottom-0 mx-auto w-[min(560px,100%)]"
      }
      style={{ zIndex: index + 1 }}
    >
      <motion.div
        ref={setPanelEl}
        role="dialog"
        aria-modal={isTop || undefined}
        aria-labelledby={titleId}
        aria-describedby={descId}
        tabIndex={-1}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        style={{ y, scale, maxHeight: cap, transformOrigin: "50% 0%" }}
        className={`pointer-events-auto relative flex flex-col overflow-hidden bg-surface font-sans text-foreground shadow-floating outline-none ${
          mode === "dialog" ? "rounded-[24px]" : "rounded-t-[24px]"
        } ${def.className ?? ""}`}
      >
        {mode === "sheet" ? (
          <div aria-hidden className="flex h-[13px] flex-none items-end justify-center">
            <span className="block h-[5px] w-9 rounded-full bg-border-strong/60" />
          </div>
        ) : null}
        <header className="grid flex-none grid-cols-[1fr_auto_1fr] items-start px-2.5 pb-0.5 pt-1.5">
          <span className="flex min-w-0">
            {index > 0 && parentLabel ? (
              <button
                type="button"
                aria-label={parentLabel}
                onClick={props.onPop}
                className="flex h-8 items-center gap-1 rounded-[13px] px-1.5 text-[13px] font-medium leading-[18.85px] text-secondary transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-focus"
              >
                <ChevronLeft aria-hidden className="size-4 rtl:-scale-x-100" strokeWidth={1.5} />
                <bdi className="truncate max-[640px]:hidden">{parentLabel}</bdi>
              </button>
            ) : null}
          </span>
          <span className="flex min-w-0 flex-col items-center px-2 pt-[5px] text-center">
            <h2 id={titleId} className="truncate font-display text-sm font-medium leading-[15.4px]">
              <bdi>{def.title}</bdi>
            </h2>
            {def.description ? (
              <p id={descId} className="mt-1 text-[13px] leading-[18.85px] text-secondary">
                <bdi>{def.description}</bdi>
              </p>
            ) : null}
          </span>
          <span className="flex justify-end">
            <button
              type="button"
              aria-label={stackLength > 1 ? labels.closeAll : labels.close}
              onClick={props.onClose}
              className="flex h-8 w-9 items-center justify-center rounded-[13px] text-secondary transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-focus"
            >
              <X aria-hidden className="size-4" strokeWidth={1.5} />
            </button>
          </span>
        </header>
        <div ref={bodyRef} className="min-h-0 flex-1 overflow-y-auto px-4 pb-1 pt-2">
          <div className="pb-1">{def.children}</div>
        </div>
        {def.footer ? <div className="flex flex-none items-center justify-end gap-2 px-4 pb-4 pt-3">{def.footer}</div> : <div className="flex-none pb-3" />}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-black"
          initial={false}
          animate={{ opacity: Math.min(depth * 0.16, 0.4) }}
          transition={pickTransition(reduced, motionTokens.spring.gentle)}
        />
      </motion.div>
    </motion.div>
  );
}
