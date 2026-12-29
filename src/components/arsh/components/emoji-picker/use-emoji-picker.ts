import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  buildRows,
  findEntry,
  getCategories,
  loadStored,
  searchEmoji,
  withTone,
} from "./data";
import type { Section } from "./data";
import type {
  EmojiEntry,
  EmojiPickerProps,
  SkinTone,
} from "./types";
import { DEFAULT_RECENT } from "./types";

export function useEmojiPicker({
  onSelect,
  skinTone,
  defaultSkinTone = 0,
  onSkinToneChange,
  storageKey = "arsh-emoji-picker",
  recentLimit = 27,
  defaultRecent = DEFAULT_RECENT,
  columns,
  autoFocus = false,
}: EmojiPickerProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const rootRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const lockUntil = useRef(0);
  const [stored] = useState(() => loadStored(storageKey));
  const [recent, setRecent] = useState<string[]>(stored.recent);
  const [toneState, setToneState] = useState<SkinTone>(
    stored.tone ?? defaultSkinTone,
  );
  const tone = skinTone ?? toneState;
  const [toneOpen, setToneOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(-1);
  const [preview, setPreview] = useState<EmojiEntry | null>(null);
  const [category, setCategory] = useState(0);
  const [width, setWidth] = useState(352);
  const [scrollTop, setScrollTop] = useState(0);
  const [viewH, setViewH] = useState(267);

  const searching = query.trim().length > 0;
  const cols = columns ?? Math.max(6, Math.floor((width - 16) / 36));
  const cell = (width - 16) / cols;

  const sections = useMemo<Section[]>(() => {
    if (searching)
      return [{ id: "search", label: "Search results", entries: searchEmoji(query) }];
    const popular = (recent.length ? recent : defaultRecent)
      .map((e) => findEntry(e))
      .filter((e): e is EmojiEntry => Boolean(e));
    return [
      { id: "popular", label: "Popular", entries: popular },
      ...getCategories(),
    ];
  }, [searching, query, recent, defaultRecent]);

  const { rows, flat, totalH, sectionTops } = useMemo(
    () => buildRows(sections, cols, cell),
    [sections, cols, cell],
  );

  const persist = useCallback(
    (nextRecent: string[], nextTone: SkinTone) => {
      if (!storageKey) return;
      try {
        localStorage.setItem(
          storageKey,
          JSON.stringify({ recent: nextRecent, tone: nextTone }),
        );
      } catch {
        /* blocked storage falls back to memory */
      }
    },
    [storageKey],
  );

  useEffect(() => {
    const root = rootRef.current;
    const scroller = scrollerRef.current;
    if (!root || !scroller) return;
    const ro = new ResizeObserver(() => {
      setWidth(root.clientWidth);
      setViewH(scroller.clientHeight);
    });
    ro.observe(root);
    ro.observe(scroller);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (autoFocus) searchRef.current?.focus();
  }, [autoFocus]);

  useEffect(() => {
    setActive(searching && flat.length ? 0 : -1);
    setPreview(searching && flat.length ? (flat[0] ?? null) : null);
    scrollerRef.current?.scrollTo({ top: 0 });
    setScrollTop(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const pick = useCallback(
    (entry: EmojiEntry, event: React.MouseEvent | React.KeyboardEvent) => {
      const nextRecent = [
        entry.emoji,
        ...recent.filter((e) => e !== entry.emoji),
      ].slice(0, recentLimit);
      setRecent(nextRecent);
      persist(nextRecent, tone);
      onSelect?.(
        { emoji: withTone(entry, tone), base: entry.emoji, name: entry.name, skinTone: tone },
        event,
      );
    },
    [recent, recentLimit, tone, persist, onSelect],
  );

  const setTone = (next: SkinTone) => {
    setToneState(next);
    onSkinToneChange?.(next);
    persist(recent, next);
  };

  // Escape closes the tone menu, then clears the search, before any
  // surrounding popover sees it.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (toneOpen) {
        e.preventDefault();
        e.stopPropagation();
        setToneOpen(false);
      } else if (query) {
        e.preventDefault();
        e.stopPropagation();
        setQuery("");
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [toneOpen, query]);

  const onScroll = () => {
    const el = scrollerRef.current;
    if (!el) return;
    setScrollTop(el.scrollTop);
    if (searching || Date.now() < lockUntil.current) return;
    let current = 0;
    sectionTops.forEach((t, i) => {
      if (t <= el.scrollTop + 1) current = i;
    });
    setCategory(current);
  };

  const jumpTo = (index: number) => {
    setCategory(index);
    if (searching) setQuery("");
    lockUntil.current = Date.now() + 900;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    requestAnimationFrame(() =>
      scrollerRef.current?.scrollTo({
        top: sectionTops[index] ?? 0,
        behavior: reduced ? "auto" : "smooth",
      }),
    );
  };

  const ensureVisible = (index: number) => {
    const el = scrollerRef.current;
    const row = rows.find(
      (r) => r.kind === "cells" && index >= r.start && index < r.start + r.entries.length,
    );
    if (!el || !row) return;
    if (row.top < el.scrollTop) el.scrollTo({ top: row.top });
    else if (row.top + row.h > el.scrollTop + el.clientHeight)
      el.scrollTo({ top: row.top + row.h - el.clientHeight });
  };

  const moveActive = (next: number) => {
    const clamped = Math.max(0, Math.min(flat.length - 1, next));
    setActive(clamped);
    setPreview(flat[clamped] ?? null);
    ensureVisible(clamped);
  };

  const gridKeyDown = (e: React.KeyboardEvent) => {
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const page = Math.max(1, Math.floor(viewH / cell)) * cols;
    const cur = active < 0 ? 0 : active;
    let next: number | null = null;
    switch (e.key) {
      case "ArrowRight": next = cur + (rtl ? -1 : 1); break;
      case "ArrowLeft": next = cur + (rtl ? 1 : -1); break;
      case "ArrowDown": next = cur + cols; break;
      case "ArrowUp":
        if (cur < cols) { e.preventDefault(); searchRef.current?.focus(); return; }
        next = cur - cols; break;
      case "Home": next = e.ctrlKey || e.metaKey ? 0 : cur - (cur % cols); break;
      case "End": next = e.ctrlKey || e.metaKey ? flat.length - 1 : cur - (cur % cols) + cols - 1; break;
      case "PageDown": next = cur + page; break;
      case "PageUp": next = cur - page; break;
      case "Enter":
      case " ":
        e.preventDefault();
        if (flat[cur]) pick(flat[cur], e);
        return;
      default:
        if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
          e.preventDefault();
          setQuery((q) => q + e.key);
          searchRef.current?.focus();
        }
        return;
    }
    e.preventDefault();
    moveActive(next);
  };

  const visibleRows = rows.filter(
    (r) => r.top + r.h > scrollTop - cell * 4 && r.top < scrollTop + viewH + cell * 4,
  );
  const activeId = active >= 0 ? `${uid}-cell-${active}` : undefined;

  return {
    uid, rootRef, scrollerRef, searchRef, tone, toneOpen, setToneOpen, query,
    setQuery, active, setActive, preview, category, searching, cell, rows,
    flat, totalH, pick, setTone, onScroll, jumpTo, gridKeyDown, visibleRows,
    activeId, moveActive, setPreview,
  };
}
