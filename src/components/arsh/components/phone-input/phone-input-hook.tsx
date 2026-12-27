"use client";

import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import { animate, useMotionValue } from "motion/react";
import { motionTokens } from "./motion";
import { CLOSED_RADIUS, GLIDE, GROW, OPEN_RADIUS, PANEL_MAX, SHRINK, WIDTH, enterEase, matchesQuery, onlyDigits, standardEase } from "./phone-input-helpers";
import type { PhoneCountry } from "./phone-input-helpers";
import type { Section } from "./phone-input-helpers-2";

export function usePhoneInput1(params: Record<string, any>) {
  const { inputRef, pool, preferredCountries, reduced } = params;
const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState<string | null>(null);
  const [roll, setRoll] = useState(1);
  const needle = query.trim().toLowerCase();

  const sections = useMemo<Section[]>(() => {
    const sorted = [...pool].sort((a: any, b: any) => a.name.localeCompare(b.name));
    if (needle && needle !== "+") {
      const hits = sorted.filter((entry: any) => matchesQuery(entry, needle));
      const digitsOnly = onlyDigits(needle);
      if (digitsOnly) hits.sort((a: any, b: any) => Number(b.dial === digitsOnly) - Number(a.dial === digitsOnly) || a.dial.length - b.dial.length);
      return [{ key: "results", rows: hits.map((entry: any) => ({ key: `r-${entry.iso}`, entry })) }];
    }
    const preferred = preferredCountries.map((code: any) => pool.find((entry: any) => entry.iso === code)).filter((entry: any): entry is PhoneCountry => !!entry);
    const all = { key: "all", label: preferred.length ? "All countries" : undefined, rows: sorted.map((entry: any) => ({ key: `a-${entry.iso}`, entry })) };
    return preferred.length ? [{ key: "preferred", label: "Suggested", rows: preferred.map((entry: any) => ({ key: `p-${entry.iso}`, entry })) }, all] : [all];
  }, [needle, pool, preferredCountries]);
  const rows = useMemo(() => sections.flatMap((section: any) => section.rows), [sections]);
  const activeKey = active !== null && rows.some((row: any) => row.key === active) ? active : rows[0]?.key ?? null;
  const orderOf = useMemo(() => new Map([...pool].sort((a: any, b: any) => a.name.localeCompare(b.name)).map((entry: any, index: any) => [entry.iso, index])), [pool]);

  const rootRef = useRef<HTMLDivElement>(null);
  const controlRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLSpanElement>(null);
  const listFaceRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const rowRefs = useRef(new Map<string, HTMLElement>());

  /* One surface whose width, height, and corners spring between the country button and the open list. */
  const anchorW = useMotionValue<number | string>("auto");
  const shapeW = useMotionValue<number | string>("100%"), shapeH = useMotionValue<number | string>("100%"), radius = useMotionValue(CLOSED_RADIUS);
  const sizes = useRef({ trigger: 0, lid: 0, panel: 0, list: 0 });
  const live = useRef({ open: false, reduced: false, measured: false });
  useLayoutEffect(() => { live.current.reduced = reduced; }, [reduced]);

  const place = useCallback((animated: boolean) => {
    const { trigger, lid, panel, list } = sizes.current;
    if (!trigger || !lid) return;
    const isOpen = live.current.open;
    const next = isOpen ? { w: Math.max(trigger, panel), h: lid + 2 + list, r: OPEN_RADIUS } : { w: trigger, h: lid, r: CLOSED_RADIUS };
    if (!animated || live.current.reduced || !live.current.measured) {
      anchorW.jump(trigger); shapeW.jump(next.w); shapeH.jump(next.h); radius.jump(next.r);
      live.current.measured = true;
      return;
    }
    const growing = isOpen;
    animate(anchorW, trigger, WIDTH);
    animate(shapeW, next.w, growing ? GROW : SHRINK);
    animate(shapeH, next.h, growing ? GROW : SHRINK);
    animate(radius, next.r, growing ? GROW : SHRINK);
  }, [anchorW, radius, shapeH, shapeW]);

  const read = useCallback(() => {
    const measure = measureRef.current, control = controlRef.current, face = listFaceRef.current, root = rootRef.current;
    if (!measure || !control || !face || !root) return false;
    const panel = Math.min(PANEL_MAX, control.offsetWidth);
    root.style.setProperty("--pi-panel-w", `${panel}px`);
    const previous = sizes.current;
    const next = { trigger: measure.offsetWidth, lid: control.clientHeight, panel, list: face.offsetHeight };
    sizes.current = next;
    return next.trigger !== previous.trigger || next.lid !== previous.lid || next.panel !== previous.panel || (live.current.open && next.list !== previous.list);
  }, []);

  useLayoutEffect(() => {
    const measure = measureRef.current, control = controlRef.current, face = listFaceRef.current;
    if (read()) place(live.current.measured);
    if (!measure || !control || !face || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => { if (read()) place(live.current.measured); });
    observer.observe(measure); observer.observe(control); observer.observe(face);
    return () => observer.disconnect();
  }, [place, read]);

  const pendingFocus = useRef<"trigger" | "search" | "number" | null>(null);
  useLayoutEffect(() => {
    if (live.current.open !== open) { live.current.open = open; read(); place(true); }
    const target = pendingFocus.current;
    pendingFocus.current = null;
    if (target === "search") searchRef.current?.focus({ preventScroll: true });
    if (target === "trigger") triggerRef.current?.focus({ preventScroll: true });
    if (target === "number") { const input = inputRef.current; input?.focus({ preventScroll: true }); input?.setSelectionRange(input.value.length, input.value.length); }
  }, [open, place, read]);

  /* The highlight glides between rows on its own spring. */
  const hy = useMotionValue(0), hh = useMotionValue(0), ho = useMotionValue(0);
  const scrollIntent = useRef(false);
  /** Keyboard moves and filtering land the highlight instantly; only pointer moves glide it. */
  const keyNav = useRef(false);
  useLayoutEffect(() => {
    const node = open && activeKey ? rowRefs.current.get(activeKey) : undefined;
    if (!node) { animate(ho, 0, { duration: reduced || !open ? 0 : motionTokens.duration.instant, ease: standardEase }); return; }
    const top = node.offsetTop, height = node.offsetHeight;
    if (ho.get() < .05 || reduced || keyNav.current) { hy.jump(top); hh.jump(height); } else { animate(hy, top, GLIDE); animate(hh, height, GLIDE); }
    animate(ho, 1, { duration: reduced ? 0 : motionTokens.duration.instant, ease: enterEase });
    const scroller = scrollRef.current;
    if (scroller && scrollIntent.current) {
      scrollIntent.current = false;
      const pad = 6;
      if (top < scroller.scrollTop + pad) scroller.scrollTop = top - pad;
      else if (top + height > scroller.scrollTop + scroller.clientHeight - pad) scroller.scrollTop = top + height - scroller.clientHeight + pad;
    }
  }, [activeKey, hh, ho, hy, open, reduced, sections]);
  return { activeKey, anchorW, controlRef, hh, ho, hy, keyNav, listFaceRef, measureRef, open, orderOf, pendingFocus, query, radius, roll, rootRef, rowRefs, rows, scrollIntent, scrollRef, searchRef, sections, setActive, setOpen, setQuery, setRoll, shapeH, shapeW, triggerRef };
}

