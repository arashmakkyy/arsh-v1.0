import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import type { GooeyGeometry, GooeyMenuItem } from "./types";

interface Options {
  items: GooeyMenuItem[];
  openProp?: boolean;
  defaultOpen: boolean;
  onOpenChange?: (open: boolean) => void;
  geometry: GooeyGeometry;
  rtl: boolean;
}

export function useGooeyMenu({ items, openProp, defaultOpen, onOpenChange, geometry, rtl }: Options) {
  const [uncontrolled, setUncontrolled] = useState(defaultOpen);
  const open = openProp ?? uncontrolled;
  const [active, setActive] = useState<number | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const setOpen = (next: boolean) => {
    if (openProp === undefined) setUncontrolled(next);
    onOpenChange?.(next);
    if (!next) setActive(null);
  };

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, openProp]);

  const enabledIndexes = () =>
    items.map((it, j) => (it.disabled ? -1 : j)).filter((j) => j >= 0);

  const focusItem = (i: number) => {
    const enabled = enabledIndexes();
    if (!enabled.length) return;
    const wrapped = enabled[((i % enabled.length) + enabled.length) % enabled.length];
    if (wrapped !== undefined) itemRefs.current[wrapped]?.focus();
  };

  const focusFrom = (current: number, delta: number) => {
    const pos = enabledIndexes().indexOf(current);
    focusItem(pos + delta);
  };

  const onTriggerKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      if (!open) setOpen(true);
      requestAnimationFrame(() => focusItem(0));
    } else if (e.key === "Escape" && open) {
      setOpen(false);
    }
  };

  const onItemKey = (e: KeyboardEvent, i: number) => {
    const { horizontal, sign, axisSign } = geometry;
    const toward = horizontal
      ? axisSign > 0
        ? "ArrowRight"
        : "ArrowLeft"
      : sign < 0
        ? "ArrowUp"
        : "ArrowDown";
    const away = horizontal
      ? axisSign > 0
        ? "ArrowLeft"
        : "ArrowRight"
      : sign < 0
        ? "ArrowDown"
        : "ArrowUp";
    const nextSide = rtl ? "ArrowLeft" : "ArrowRight";
    const prevSide = rtl ? "ArrowRight" : "ArrowLeft";
    if (e.key === toward || (!horizontal && e.key === nextSide)) {
      e.preventDefault();
      focusFrom(i, 1);
    } else if (e.key === away || (!horizontal && e.key === prevSide)) {
      e.preventDefault();
      focusFrom(i, -1);
    } else if (e.key === "Home") {
      e.preventDefault();
      focusItem(0);
    } else if (e.key === "End") {
      e.preventDefault();
      focusItem(items.length - 1);
    } else if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
    } else if (e.key === "Tab") {
      setOpen(false);
    }
  };

  const select = (item: GooeyMenuItem) => {
    item.onSelect?.();
    setOpen(false);
    triggerRef.current?.focus();
  };

  return {
    open,
    active,
    setActive,
    setOpen,
    rootRef,
    triggerRef,
    itemRefs,
    focusItem,
    onTriggerKey,
    onItemKey,
    select,
  };
}
