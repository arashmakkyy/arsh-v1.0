import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { BACK_ID } from "./menu-rows";
import type { GlassMenuGroup, GlassMenuItem } from "./types";

interface Options {
  groups: GlassMenuGroup[];
  openProp?: boolean;
  defaultOpen: boolean;
  onOpenChange?: (open: boolean) => void;
  onSelect?: (id: string, item: GlassMenuItem) => void;
}

export function useGlassMenu({ groups, openProp, defaultOpen, onOpenChange, onSelect }: Options) {
  const [openState, setOpenState] = useState(defaultOpen);
  const open = openProp ?? openState;
  const [sub, setSub] = useState<GlassMenuItem | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [direction, setDirection] = useState(1);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef(new Map<string, HTMLButtonElement>());
  const typeahead = useRef({ text: "", at: 0 });
  const focusOnOpen = useRef<"first" | "last" | null>(null);

  const setOpen = useCallback(
    (next: boolean) => {
      if (openProp === undefined) setOpenState(next);
      onOpenChange?.(next);
      if (!next) {
        setSub(null);
        setActiveId(null);
      }
    },
    [openProp, onOpenChange],
  );

  const rows = useMemo<GlassMenuItem[]>(() => {
    if (sub) return [{ id: BACK_ID, label: sub.label }, ...(sub.items ?? [])];
    return groups.flatMap((g) => g.items);
  }, [groups, sub]);
  const enabled = useMemo(() => rows.filter((r) => !r.disabled), [rows]);

  const focusRow = useCallback((id: string | null) => {
    setActiveId(id);
    if (id) rowRefs.current.get(id)?.focus({ preventScroll: true });
  }, []);

  const openMenu = useCallback(
    (initial: "first" | "last" | null) => {
      focusOnOpen.current = initial;
      setOpen(true);
    },
    [setOpen],
  );

  const closeMenu = useCallback(
    (returnFocus: boolean) => {
      setOpen(false);
      if (returnFocus) triggerRef.current?.focus({ preventScroll: true });
    },
    [setOpen],
  );

  // Focus the requested row (or the menu itself) once the panel mounts.
  useEffect(() => {
    if (!open) return;
    const initial = focusOnOpen.current;
    focusOnOpen.current = null;
    const frame = requestAnimationFrame(() => {
      if (initial === "first") focusRow(enabled[0]?.id ?? null);
      else if (initial === "last") focusRow(enabled[enabled.length - 1]?.id ?? null);
      else menuRef.current?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Pressing outside closes without stealing focus.
  useEffect(() => {
    if (!open) return;
    const onDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open, setOpen]);

  const choose = useCallback(
    (item: GlassMenuItem) => {
      if (item.disabled) return;
      if (item.items) {
        setDirection(1);
        setSub(item);
        requestAnimationFrame(() =>
          focusRow(item.items?.find((i) => !i.disabled)?.id ?? BACK_ID),
        );
        return;
      }
      onSelect?.(item.id, item);
      if (!item.keepOpen) closeMenu(true);
    },
    [onSelect, closeMenu, focusRow],
  );

  const goBack = useCallback(() => {
    const parentId = sub?.id;
    setDirection(-1);
    setSub(null);
    requestAnimationFrame(() => focusRow(parentId ?? null));
  }, [sub, focusRow]);

  const move = useCallback(
    (delta: number) => {
      if (!enabled.length) return;
      const index = enabled.findIndex((r) => r.id === activeId);
      const next =
        index === -1
          ? delta > 0
            ? enabled[0]
            : enabled[enabled.length - 1]
          : enabled[(index + delta + enabled.length) % enabled.length];
      if (next) focusRow(next.id);
    },
    [enabled, activeId, focusRow],
  );

  const onMenuKeyDown = (event: KeyboardEvent) => {
    const rtl = rootRef.current ? getComputedStyle(rootRef.current).direction === "rtl" : false;
    const active = rows.find((r) => r.id === activeId);
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        move(1);
        break;
      case "ArrowUp":
        event.preventDefault();
        move(-1);
        break;
      case "Home":
        event.preventDefault();
        focusRow(enabled[0]?.id ?? null);
        break;
      case "End":
        event.preventDefault();
        focusRow(enabled[enabled.length - 1]?.id ?? null);
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        if (active) (active.id === BACK_ID ? goBack() : choose(active));
        break;
      case "ArrowRight":
      case "ArrowLeft": {
        const forward = (event.key === "ArrowRight") !== rtl;
        if (forward && active?.items) {
          event.preventDefault();
          choose(active);
        } else if (!forward && sub) {
          event.preventDefault();
          goBack();
        }
        break;
      }
      case "Escape":
        event.preventDefault();
        if (sub) goBack();
        else closeMenu(true);
        break;
      case "Tab":
        event.preventDefault();
        closeMenu(true);
        break;
      default: {
        if (event.key.length !== 1 || event.metaKey || event.ctrlKey || event.altKey) return;
        const now = Date.now();
        const buffer =
          now - typeahead.current.at > 600 ? event.key : typeahead.current.text + event.key;
        typeahead.current = { text: buffer, at: now };
        const start = enabled.findIndex((r) => r.id === activeId);
        const ordered = [...enabled.slice(start + 1), ...enabled.slice(0, start + 1)];
        const match = ordered.find((r) =>
          r.label.toLowerCase().startsWith(buffer.toLowerCase()),
        );
        if (match) focusRow(match.id);
      }
    }
  };

  const onTriggerKeyDown = (event: KeyboardEvent) => {
    if (open) return;
    if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openMenu("first");
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      openMenu("last");
    }
  };

  return {
    open,
    sub,
    activeId,
    setActiveId,
    direction,
    rootRef,
    triggerRef,
    menuRef,
    rowRefs,
    openMenu,
    closeMenu,
    choose,
    goBack,
    onMenuKeyDown,
    onTriggerKeyDown,
  };
}
