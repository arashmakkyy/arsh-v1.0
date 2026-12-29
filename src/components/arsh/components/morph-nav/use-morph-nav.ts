import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import {
  hasPanel,
  panelInnerWidth,
  rankSearch,
  type MorphNavDestination,
  type MorphNavItem,
  type MorphNavProps,
  type MorphNavSearchEntry,
} from "./types";

export function useMorphNav(props: MorphNavProps) {
  const { items, search, compact = false, collapseBelow = 720, onNavigate } = props;
  const reduced = useReducedMotion() ?? false;
  const [openValue, setOpenValue] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [hoverValue, setHoverValue] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [containerW, setContainerW] = useState(0);
  const [barW, setBarW] = useState(0);
  const [panelH, setPanelH] = useState(0);
  const rootRef = useRef<HTMLElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const searchButtonRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef(new Map<string, HTMLButtonElement>());
  const timers = useRef<number[]>([]);
  const directionRef = useRef(1);
  const prevIndexRef = useRef(-1);

  const narrow = containerW > 0 && containerW < collapseBelow;
  const barH = narrow ? 52 : compact ? 46 : 56;
  const openItem = items.find((item) => item.value === openValue && hasPanel(item));
  const panelOpen = Boolean(openItem) || openValue === "__menu";
  const results = useMemo(() => (search ? rankSearch(search.items, query) : []), [search, query]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const ro = new ResizeObserver(() => setContainerW(root.clientWidth));
    ro.observe(root);
    setContainerW(root.clientWidth);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    const ro = new ResizeObserver(() => setBarW(bar.offsetWidth));
    ro.observe(bar);
    setBarW(bar.offsetWidth);
    return () => ro.disconnect();
  }, [narrow, compact]);
  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    const ro = new ResizeObserver(() => setPanelH(panel.offsetHeight));
    ro.observe(panel);
    setPanelH(panel.offsetHeight);
    return () => ro.disconnect();
  }, [openValue, searchOpen, query, results.length]);

  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  const later = (fn: () => void, ms: number) => {
    clearTimers();
    timers.current.push(window.setTimeout(fn, ms));
  };
  useEffect(() => clearTimers, []);

  const open = useCallback(
    (value: string | null) => {
      const index = items.findIndex((item) => item.value === value);
      if (index >= 0 && prevIndexRef.current >= 0 && index !== prevIndexRef.current) {
        const rtl = rootRef.current && getComputedStyle(rootRef.current).direction === "rtl";
        directionRef.current = (index > prevIndexRef.current ? 1 : -1) * (rtl ? -1 : 1);
      }
      if (index >= 0) prevIndexRef.current = index;
      setOpenValue(value);
    },
    [items],
  );
  const closeAll = useCallback(() => {
    setOpenValue(null);
    setHoverValue(null);
  }, []);
  const navigate = useCallback(
    (destination: MorphNavDestination) => onNavigate?.(destination),
    [onNavigate],
  );

  useEffect(() => {
    if (!panelOpen && !searchOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        closeAll();
        setSearchOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [panelOpen, searchOpen, closeAll]);

  const mouseHover = () =>
    typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  const onItemEnter = (item: MorphNavItem) => {
    if (!mouseHover() || searchOpen) return;
    setHoverValue(item.value);
    if (hasPanel(item)) {
      if (openValue === item.value) clearTimers();
      else later(() => open(item.value), openValue ? 0 : 60);
    } else if (openValue) {
      later(() => setOpenValue(null), 60);
    }
  };
  const onItemClick = (item: MorphNavItem) => {
    clearTimers();
    if (hasPanel(item)) open(openValue === item.value ? null : item.value);
    else {
      closeAll();
      navigate({ label: item.label, href: item.href, section: item.label });
    }
  };
  const closeSearch = (refocus = true) => {
    setSearchOpen(false);
    setQuery("");
    setActiveIndex(0);
    if (refocus) searchButtonRef.current?.focus();
  };
  const pickSearch = (entry: MorphNavSearchEntry) => {
    navigate({ label: entry.label, href: entry.href, section: entry.group });
    closeSearch(false);
  };

  const focusItem = (index: number) => {
    const item = items[(index + items.length) % items.length];
    if (!item) return;
    itemRefs.current.get(item.value)?.focus();
    if (openValue && hasPanel(item)) open(item.value);
  };
  const onItemKeyDown = (event: React.KeyboardEvent, item: MorphNavItem) => {
    const index = items.indexOf(item);
    const rtl = rootRef.current && getComputedStyle(rootRef.current).direction === "rtl";
    const forward = rtl ? "ArrowLeft" : "ArrowRight";
    const backward = rtl ? "ArrowRight" : "ArrowLeft";
    if (event.key === forward) { event.preventDefault(); focusItem(index + 1); }
    else if (event.key === backward) { event.preventDefault(); focusItem(index - 1); }
    else if (event.key === "Home") { event.preventDefault(); focusItem(0); }
    else if (event.key === "End") { event.preventDefault(); focusItem(items.length - 1); }
    else if ((event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") && hasPanel(item)) {
      event.preventDefault();
      open(item.value);
      requestAnimationFrame(() =>
        panelRef.current?.querySelector<HTMLElement>("[data-mn-link]")?.focus(),
      );
    } else if (event.key === "Escape" && openValue) {
      event.preventDefault();
      closeAll();
    }
  };
  const onPanelKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") {
      event.preventDefault();
      const trigger = openValue;
      closeAll();
      if (trigger) itemRefs.current.get(trigger)?.focus();
      return;
    }
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    const links = [...(panelRef.current?.querySelectorAll<HTMLElement>("[data-mn-link]") ?? [])];
    const current = links.indexOf(document.activeElement as HTMLElement);
    if (current < 0) return;
    event.preventDefault();
    if (event.key === "ArrowUp" && current === 0) {
      if (openValue) itemRefs.current.get(openValue)?.focus();
    } else {
      links[(current + (event.key === "ArrowDown" ? 1 : -1) + links.length) % links.length]?.focus();
    }
  };

  const panelW = openItem ? panelInnerWidth(openItem) + 16 : openValue === "__menu" ? 286 : 0;
  const cap = containerW > 0 ? containerW - 16 : Infinity;
  const targetW = searchOpen
    ? Math.min(544, cap)
    : Math.max(barW, Math.min(panelW, cap));
  const targetH = barH + (panelOpen || searchOpen ? panelH : 0);
  const growing = panelOpen || searchOpen;

return {
  reduced, openValue, searchOpen, hoverValue, query, setQuery, activeIndex, setActiveIndex,
  narrow, barH, openItem, panelOpen, results, rootRef, barRef, panelRef, inputRef,
  searchButtonRef, itemRefs, directionRef, open, closeAll, navigate, mouseHover, later,
  onItemEnter, onItemClick, closeSearch, pickSearch, onItemKeyDown, onPanelKeyDown,
  panelW, cap, targetW, targetH, growing, setSearchOpen, setHoverValue, setOpenValue,
};
}
