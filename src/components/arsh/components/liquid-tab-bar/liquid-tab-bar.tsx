"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { motionTokens } from "../../lib/motion-tokens";
import { GAP, PAD, SLOT, TabContent, slotWidth } from "./parts";
import { liquidPanelId, liquidTabId } from "./types";
import type { LiquidTabBarProps } from "./types";

export type { LiquidLabels, LiquidTab, LiquidTabBarProps } from "./types";
export { liquidPanelId, liquidTabId } from "./types";

const LEAN = 6.5;

export function LiquidTabBar({
  tabs,
  value,
  onValueChange,
  labels = "active",
  label = "Sections",
  id,
  className,
}: LiquidTabBarProps) {
  const autoId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const baseId = id ?? `liquid-${autoId}`;
  const reduced = useReducedMotion() ?? false;
  const rootRef = useRef<HTMLDivElement>(null);
  const measureRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [labelWs, setLabelWs] = useState<number[]>(() => tabs.map(() => 36));
  const [rtl, setRtl] = useState(false);
  const [hover, setHover] = useState(-1);
  const [dragX, setDragX] = useState<number | null>(null);
  const dragRef = useRef<{ startX: number; center: number; moved: boolean; pts: { x: number; t: number }[] } | null>(null);
  const suppressClick = useRef(false);

  const selIdx = Math.max(0, tabs.findIndex((t) => t.value === value));

  useLayoutEffect(() => {
    const measure = () =>
      setLabelWs(tabs.map((_, i) => measureRefs.current[i]?.offsetWidth ?? 36));
    measure();
    document.fonts?.ready.then(measure).catch(() => {});
  }, [tabs]);

  useEffect(() => {
    const read = () =>
      setRtl(rootRef.current ? getComputedStyle(rootRef.current).direction === "rtl" : false);
    read();
    const mo = new MutationObserver(read);
    mo.observe(document.documentElement, { attributes: true, subtree: true, attributeFilter: ["dir"] });
    return () => mo.disconnect();
  }, []);

  const widthsFor = (sel: number) =>
    tabs.map((t, i) => slotWidth(t, labelWs[i] ?? 36, labels, i === sel));
  const widths = widthsFor(selIdx);
  const totalW = PAD * 2 + widths.reduce((a, b) => a + b, 0) + GAP * (tabs.length - 1);
  const slotX = (ws: number[], i: number) =>
    PAD + ws.slice(0, i).reduce((a, b) => a + b + GAP, 0);

  // Lens geometry in logical (inline-start) coordinates.
  let lensX = slotX(widths, selIdx);
  let lensW = widths[selIdx] ?? SLOT;
  if (dragX != null) {
    lensX = dragX - lensW / 2;
  } else if (hover >= 0 && hover !== selIdx && !reduced) {
    if (hover > selIdx) lensW += LEAN;
    else { lensX -= LEAN; lensW += LEAN; }
  }
  const lensPhysicalX = rtl ? totalW - lensX - lensW : lensX;
  const spring = reduced ? { duration: 0 } : motionTokens.spring.smooth;

  const select = (i: number, focus = false) => {
    if (tabs[i] && tabs[i].value !== value) onValueChange(tabs[i].value);
    if (focus) btnRefs.current[i]?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent, i: number) => {
    const n = tabs.length;
    let next: number | null = null;
    if (e.key === "ArrowRight") next = (i + (rtl ? -1 : 1) + n) % n;
    else if (e.key === "ArrowLeft") next = (i + (rtl ? 1 : -1) + n) % n;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = n - 1;
    if (next != null) { e.preventDefault(); select(next, true); }
  };

  const centers = widths.map((w, i) => slotX(widths, i) + w / 2);

  const onPointerDown = (e: React.PointerEvent, i: number) => {
    if (i !== selIdx || e.button !== 0) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragRef.current = { startX: e.clientX, center: centers[selIdx] ?? 0, moved: false, pts: [{ x: e.clientX, t: performance.now() }] };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (!d) return;
    const dx = (rtl ? -1 : 1) * (e.clientX - d.startX);
    if (Math.abs(dx) > 4) d.moved = true;
    if (!d.moved) return;
    d.pts.push({ x: e.clientX, t: performance.now() });
    if (d.pts.length > 6) d.pts.shift();
    const lo = centers[0] ?? 0, hi = centers[centers.length - 1] ?? lo;
    let c = d.center + dx;
    if (c < lo) c = lo + (c - lo) * 0.35;
    if (c > hi) c = hi + (c - hi) * 0.35;
    setDragX(c);
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const d = dragRef.current;
    dragRef.current = null;
    if (!d) return;
    setDragX(null);
    if (!d.moved) return;
    suppressClick.current = true;
    const now = performance.now();
    const old = d.pts.find((p) => now - p.t > 60) ?? d.pts[0] ?? { x: e.clientX, t: now };
    const v = ((rtl ? -1 : 1) * (e.clientX - old.x)) / Math.max(1, now - old.t); // logical px/ms
    const projected = d.center + (rtl ? -1 : 1) * (e.clientX - d.startX) + v * 180;
    let best = selIdx, bestDist = Infinity;
    tabs.forEach((_, i) => {
      const ws = widthsFor(i);
      const c = slotX(ws, i) + (ws[i] ?? SLOT) / 2;
      const dist = Math.abs(c - projected);
      if (dist < bestDist) { bestDist = dist; best = i; }
    });
    if (best === selIdx && Math.abs(v) > 0.45) {
      best = Math.min(tabs.length - 1, Math.max(0, selIdx + Math.sign(v)));
    }
    select(best);
  };

  return (
    <div
      ref={rootRef}
      role="tablist"
      aria-label={label}
      className={`relative inline-flex max-w-full rounded-full bg-surface-muted text-[13px] font-medium text-secondary shadow-[inset_0_0_0_1px_var(--border-subtle)] ${className ?? ""}`}
      style={{ height: SLOT + PAD * 2, touchAction: "pan-y" }}
      onPointerLeave={() => setHover(-1)}
    >
      {/* hidden label measurement */}
      <div aria-hidden="true" className="pointer-events-none absolute top-0 start-0 flex overflow-hidden opacity-0">
        {tabs.map((t, i) => (
          <span
            key={t.value}
            ref={(el) => { measureRefs.current[i] = el; }}
            className="text-[13px] font-medium whitespace-nowrap"
          >
            {t.label}
          </span>
        ))}
      </div>

      <div className="flex" style={{ padding: PAD, gap: GAP }}>
        {tabs.map((tab, i) => (
          <motion.button
            key={tab.value}
            ref={(el) => { btnRefs.current[i] = el; }}
            type="button"
            role="tab"
            id={liquidTabId(baseId, tab.value)}
            aria-selected={i === selIdx}
            aria-controls={liquidPanelId(baseId, tab.value)}
            aria-label={tab.badgeLabel ? `${tab.label}, ${tab.badgeLabel}` : tab.label}
            tabIndex={i === selIdx ? 0 : -1}
            className="relative shrink-0 cursor-pointer overflow-hidden rounded-full outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            style={{ height: SLOT }}
            initial={false}
            animate={{ width: widths[i] }}
            transition={spring}
            onClick={() => {
              if (suppressClick.current) { suppressClick.current = false; return; }
              select(i);
            }}
            onKeyDown={(e) => onKeyDown(e, i)}
            onPointerEnter={(e) => { if (e.pointerType === "mouse") setHover(i); }}
            onPointerDown={(e) => onPointerDown(e, i)}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
          >
            <TabContent tab={tab} labels={labels} selected={i === selIdx} reduced={reduced} />
          </motion.button>
        ))}
      </div>

      {/* lens: accent pill clipping an inverted copy of the tabs */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute top-1 overflow-hidden rounded-full bg-accent text-control-thumb dark:bg-[oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)]"
        style={{ height: SLOT, left: 0 }}
        initial={false}
        animate={{ x: lensPhysicalX, width: lensW }}
        transition={dragX != null ? { duration: 0 } : spring}
      >
        <motion.div
          className="absolute top-0 flex"
          style={{ width: totalW, padding: PAD, gap: GAP, paddingTop: 0, left: 0 }}
          initial={false}
          animate={{ x: -lensPhysicalX }}
          transition={dragX != null ? { duration: 0 } : spring}
        >
          {tabs.map((tab, i) => (
            <motion.span
              key={tab.value}
              className="relative block shrink-0 overflow-hidden rounded-full"
              style={{ height: SLOT }}
              initial={false}
              animate={{ width: widths[i] }}
              transition={spring}
            >
              <TabContent tab={tab} labels={labels} selected={i === selIdx} inverted reduced={reduced} />
            </motion.span>
          ))}
        </motion.div>
      </motion.div>
    </div>
  );
}

export default LiquidTabBar;
