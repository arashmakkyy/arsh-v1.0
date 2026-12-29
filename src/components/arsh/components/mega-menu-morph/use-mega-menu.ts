import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { PanelGeometry } from "./panel";
import { hasMenu, type MegaMenuItem, type MegaMenuMorphProps } from "./types";

interface Sample { x: number; y: number; t: number }
const inTriangle = (p: Sample, a: Sample, b: Sample, c: Sample) => {
  const s = (u: Sample, v: Sample, w: Sample) =>
    (u.x - w.x) * (v.y - w.y) - (v.x - w.x) * (u.y - w.y);
  const d1 = s(p, a, b), d2 = s(p, b, c), d3 = s(p, c, a);
  return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
};

export function useMegaMenu(props: MegaMenuMorphProps, items: MegaMenuItem[]) {
  const {
    value, defaultValue = null, onValueChange, openDelay = 90, closeDelay = 240,
    collapseBelow = "auto", showSafeArea = false,
  } = props;
  const [internal, setInternal] = useState<string | null>(defaultValue);
  const open = value !== undefined ? value : internal;
  const [hovered, setHovered] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [rootW, setRootW] = useState(0);
  const [naturalW, setNaturalW] = useState(0);
  const [rtl, setRtl] = useState(false);
  const [direction, setDirection] = useState(1);
  const [sizes, setSizes] = useState<Record<string, { w: number; h: number }>>({});
  const [highlight, setHighlight] = useState<{ x: number; w: number } | null>(null);
  const [pointer, setPointer] = useState<Sample | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const triggerRefs = useRef(new Map<string, HTMLElement>());
  const timers = useRef<number[]>([]);
  const samples = useRef<Sample[]>([]);
  const openRef = useRef(open);
  openRef.current = open;

  const folded = rootW > 0 && (typeof collapseBelow === "number"
    ? rootW < collapseBelow
    : naturalW > 0 && rootW < naturalW);
  const openItem = items.find((i) => i.value === open && hasMenu(i)) ?? null;

  const clearTimers = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);
  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);
  const setOpen = useCallback((next: string | null) => {
    if (next && openRef.current && next !== openRef.current) {
      const from = items.findIndex((i) => i.value === openRef.current);
      const to = items.findIndex((i) => i.value === next);
      setDirection(to > from ? 1 : -1);
    }
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  }, [items, onValueChange, value]);
  const scheduleClose = useCallback(() => {
    clearTimers();
    later(() => { setOpen(null); setHovered(null); }, closeDelay);
  }, [clearTimers, later, setOpen, closeDelay]);

  useEffect(() => {
    const root = rootRef.current, measure = measureRef.current;
    if (!root) return;
    setRtl(getComputedStyle(root).direction === "rtl");
    const observer = new ResizeObserver(() => {
      setRootW(root.offsetWidth);
      if (measure) setNaturalW(measure.offsetWidth + 28);
    });
    observer.observe(root);
    if (measure) observer.observe(measure);
    return () => observer.disconnect();
  }, [items, props.actions, props.brand]);

  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(null); setSheetOpen(false); setHovered(null);
      }
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [setOpen]);

  const geometry: PanelGeometry = useMemo(() => {
    if (!openItem) return { x: 8, width: 320, height: 180, caret: 24 };
    const size = sizes[openItem.value] ?? { w: 432, h: 180 };
    const width = Math.min(size.w, Math.max(0, rootW - 16));
    const trigger = triggerRefs.current.get(openItem.value);
    const root = rootRef.current;
    let center = width / 2 + 8;
    if (trigger && root) {
      const t = trigger.getBoundingClientRect(), r = root.getBoundingClientRect();
      center = t.left - r.left + t.width / 2;
    }
    const x = Math.min(Math.max(center - width / 2, 8), Math.max(8, rootW - 8 - width));
    return {
      x, width, height: size.h,
      caret: Math.min(Math.max(center - x - 6, 14), Math.max(14, width - 26)),
    };
  }, [openItem, sizes, rootW, folded]);

  const highlightTarget = hovered ?? open;
  useEffect(() => {
    const track = trackRef.current;
    const el = highlightTarget ? triggerRefs.current.get(highlightTarget) : null;
    if (!track || !el || folded) { setHighlight(null); return; }
    const t = el.getBoundingClientRect(), r = track.getBoundingClientRect();
    setHighlight({ x: t.left - r.left, w: t.width });
  }, [highlightTarget, rootW, folded, items]);

  const onMeasure = useCallback((v: string, w: number, h: number) => {
    setSizes((prev) => {
      const old = prev[v];
      if (old && Math.abs(old.w - w) < 0.5 && Math.abs(old.h - h) < 0.5) return prev;
      return { ...prev, [v]: { w, h } };
    });
  }, []);

  const enterTrigger = (item: MegaMenuItem, pointerType: string) => {
    if (pointerType === "touch") return;
    clearTimers();
    setHovered(item.value);
    if (!hasMenu(item)) { if (openRef.current) scheduleClose(); return; }
    if (openRef.current === item.value) return;
    if (openRef.current) {
      const now = performance.now();
      const apex = [...samples.current].reverse().find((s) => now - s.t > 60)
        ?? samples.current[0];
      const held = apex && inTriangle(
        samples.current[samples.current.length - 1] ?? apex, apex,
        { x: geometry.x, y: 70, t: 0 },
        { x: geometry.x + geometry.width, y: 70, t: 0 },
      );
      if (held) later(() => setOpen(item.value), 350);
      else setOpen(item.value);
    } else {
      later(() => setOpen(item.value), openDelay);
    }
  };

  const focusSection = (index: number, focusFirstLink = false) => {
    const item = items[(index + items.length) % items.length] as MegaMenuItem;
    triggerRefs.current.get(item.value)?.focus();
    if (focusFirstLink && hasMenu(item)) {
      window.setTimeout(() => {
        rootRef.current
          ?.querySelector<HTMLElement>(`#mm-panel-${item.value} [data-mm-link]`)
          ?.focus();
      }, 60);
    }
    return item;
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const target = e.target as HTMLElement;
    const triggerEl = target.closest<HTMLElement>("[data-mm-trigger]");
    const linkEl = target.closest<HTMLElement>("[data-mm-link]");
    const links = openItem
      ? [...(rootRef.current?.querySelectorAll<HTMLElement>(
          `#mm-panel-${openItem.value} [data-mm-link]`) ?? [])]
      : [];
    const sectionIndex = triggerEl
      ? items.findIndex((i) => i.value === triggerEl.dataset.mmTrigger)
      : items.findIndex((i) => i.value === open);
    if (e.key === "Escape") {
      if (sheetOpen) {
        setSheetOpen(false);
        rootRef.current?.querySelector<HTMLElement>("[data-mm-toggle]")?.focus();
      } else if (open) {
        setOpen(null);
        triggerRefs.current.get(open)?.focus();
      }
    } else if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && (triggerEl || linkEl)) {
      e.preventDefault();
      const step = (e.key === "ArrowRight" ? 1 : -1) * (rtl ? -1 : 1);
      const next = focusSection(sectionIndex + step, Boolean(linkEl));
      if (open || linkEl) setOpen(hasMenu(next) ? next.value : null);
      setHovered(next.value);
    } else if ((e.key === "Home" || e.key === "End") && triggerEl) {
      e.preventDefault();
      focusSection(e.key === "Home" ? 0 : items.length - 1);
    } else if (e.key === "ArrowDown" && triggerEl) {
      const item = items[sectionIndex];
      if (item && hasMenu(item)) { e.preventDefault(); setOpen(item.value); focusSection(sectionIndex, true); }
    } else if (e.key === "ArrowDown" && linkEl) {
      e.preventDefault();
      links[Math.min(links.indexOf(linkEl) + 1, links.length - 1)]?.focus();
    } else if (e.key === "ArrowUp" && linkEl) {
      e.preventDefault();
      const i = links.indexOf(linkEl);
      if (i <= 0 && open) triggerRefs.current.get(open)?.focus();
      else links[i - 1]?.focus();
    } else if (e.key === "Tab" && !e.shiftKey && triggerEl
      && open === triggerEl.dataset.mmTrigger) {
      e.preventDefault();
      links[0]?.focus();
    } else if (e.key === "Tab" && linkEl
      && links.indexOf(linkEl) === (e.shiftKey ? 0 : links.length - 1)) {
      e.preventDefault();
      if (e.shiftKey && open) triggerRefs.current.get(open)?.focus();
      else { setOpen(null); focusSection(sectionIndex + 1); }
    }
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const r = rootRef.current?.getBoundingClientRect();
    if (!r) return;
    const sample = { x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() };
    samples.current = [...samples.current.filter((s) => sample.t - s.t < 400), sample].slice(-12);
    if (showSafeArea) setPointer(sample);
  };

  const safeTriangle = showSafeArea && openItem && pointer
    ? `${pointer.x},${pointer.y} ${geometry.x},70 ${geometry.x + geometry.width},70`
    : null;

  return {
    open, openItem, hovered, setHovered, sheetOpen, setSheetOpen, rootW, rtl,
    direction, folded, geometry, highlight, safeTriangle,
    rootRef, trackRef, measureRef, triggerRefs,
    setOpen, clearTimers, scheduleClose, enterTrigger, onMeasure, onKeyDown, onPointerMove,
  };
}
