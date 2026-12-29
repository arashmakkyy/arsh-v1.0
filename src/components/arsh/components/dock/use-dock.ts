import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import type { LabelData } from "./parts";
import type { DockItem, DockProps } from "./types";

export const SLOT = 40;
export const STEP = 44;
export const TRAY_SLOT = 36;
export const TRAY_STEP = 40;

export function useDock({ items, value, onValueChange, onItemsChange }: DockProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef(new Map<string, HTMLButtonElement>());
  const trayBtnRefs = useRef(new Map<string, HTMLButtonElement>());
  const sizerRef = useRef<HTMLSpanElement>(null);
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const [lastGroup, setLastGroup] = useState<string | null>(null);
  const [shown, setShown] = useState<Record<string, string>>({});
  const [focusId, setFocusId] = useState<string | null>(null);
  const [labelData, setLabelData] = useState<LabelData | null>(null);
  const [labelVisible, setLabelVisible] = useState(false);
  const warmRef = useRef(0);
  const timers = useRef<number[]>([]);
  const draggedAt = useRef(0);
  const pointerFocus = useRef(false);
  const hoverKey = useRef<string | null>(null);

  const width = items.length * STEP + 8;
  const trayGroup = items.find((i) => i.id === (openGroup ?? lastGroup) && i.items?.length);
  const trayW = trayGroup ? trayGroup.items!.length * TRAY_STEP + 8 : 0;
  const trayIndex = trayGroup ? items.indexOf(trayGroup) : 0;
  const trayCenter = 6 + trayIndex * STEP + SLOT / 2;
  const trayX = Math.max(2, Math.min(trayCenter - trayW / 2, Math.max(2, width - trayW - 2)));

  const shownMember = useCallback(
    (item: DockItem): DockItem =>
      item.items?.find((m) => m.id === value) ??
      item.items?.find((m) => m.id === shown[item.id]) ??
      item.items![0]!,
    [value, shown],
  );

  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const isRtl = () =>
    !!rootRef.current && getComputedStyle(rootRef.current).direction === "rtl";

  const showLabel = useCallback(
    (key: string, text: string, shortcut: string | undefined, center: number, lift: number, immediate: boolean) => {
      const el = sizerRef.current;
      let w = 60;
      if (el) {
        el.textContent = text;
        w = Math.ceil(el.getBoundingClientRect().width + 20 + (shortcut ? 24 : 0));
      }
      hoverKey.current = key;
      setLabelData({ key, text, shortcut, center, width: w, lift });
      const warm = Date.now() - warmRef.current < 900;
      if (immediate || warm) setLabelVisible(true);
      else later(() => { if (hoverKey.current === key) setLabelVisible(true); }, 380);
      warmRef.current = Date.now();
    },
    [later],
  );

  const hideLabel = useCallback(() => {
    hoverKey.current = null;
    setLabelVisible(false);
    warmRef.current = Date.now();
  }, []);

  const slotCenter = (index: number) => {
    const c = 6 + index * STEP + SLOT / 2;
    return isRtl() ? width - c : c;
  };

  const onItemClick = (item: DockItem) => {
    if (Date.now() - draggedAt.current < 200) return;
    hideLabel();
    if (item.items?.length) {
      onValueChange?.(shownMember(item).id);
      setLastGroup(item.id);
      setOpenGroup((g) => (g === item.id ? null : item.id));
    } else {
      onValueChange?.(item.id);
      setOpenGroup(null);
    }
  };

  const onMemberClick = (group: DockItem, member: DockItem) => {
    hideLabel();
    setShown((s) => ({ ...s, [group.id]: member.id }));
    onValueChange?.(member.id);
    setOpenGroup(null);
    btnRefs.current.get(group.id)?.focus();
  };

  useEffect(() => {
    if (!openGroup) return;
    const onDown = (e: globalThis.PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpenGroup(null);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [openGroup]);

  const onKeyDown = (e: KeyboardEvent, item: DockItem, index: number) => {
    const dir = isRtl() ? -1 : 1;
    const focusAt = (i: number) =>
      btnRefs.current.get(items[(i + items.length) % items.length]!.id)?.focus();
    if (e.altKey && (e.key === "ArrowLeft" || e.key === "ArrowRight") && onItemsChange) {
      e.preventDefault();
      const to = index + (e.key === "ArrowRight" ? dir : -dir);
      if (to < 0 || to >= items.length) return;
      const next = [...items];
      const [moved] = next.splice(index, 1);
      next.splice(to, 0, moved!);
      onItemsChange(next, { type: "move", id: item.id, index: to });
      later(() => btnRefs.current.get(item.id)?.focus(), 0);
    } else if (e.key === "ArrowRight") { e.preventDefault(); focusAt(index + dir); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); focusAt(index - dir); }
    else if (e.key === "Home") { e.preventDefault(); focusAt(0); }
    else if (e.key === "End") { e.preventDefault(); focusAt(items.length - 1); }
    else if (e.key === "ArrowUp" && item.items?.length) {
      e.preventDefault();
      setLastGroup(item.id);
      setOpenGroup(item.id);
      later(() => trayBtnRefs.current.get(shownMember(item).id)?.focus(), 30);
    } else if (e.key === "Escape" && openGroup) {
      e.preventDefault();
      setOpenGroup(null);
      btnRefs.current.get(openGroup)?.focus();
    }
  };

  const onTrayKeyDown = (e: KeyboardEvent, group: DockItem, index: number) => {
    const members = group.items!;
    const dir = isRtl() ? -1 : 1;
    const focusAt = (i: number) =>
      trayBtnRefs.current.get(members[(i + members.length) % members.length]!.id)?.focus();
    if (e.key === "ArrowRight") { e.preventDefault(); focusAt(index + dir); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); focusAt(index - dir); }
    else if (e.key === "Home") { e.preventDefault(); focusAt(0); }
    else if (e.key === "End") { e.preventDefault(); focusAt(members.length - 1); }
    else if (e.key === "ArrowDown" || e.key === "Escape") {
      e.preventDefault();
      setOpenGroup(null);
      btnRefs.current.get(group.id)?.focus();
    } else if (e.key === "Tab") setOpenGroup(null);
  };

  const hoverProps = (
    key: string,
    text: string,
    shortcut: string | undefined,
    center: () => number,
    lift: number,
  ) => ({
    onPointerEnter: (e: PointerEvent) => {
      if (e.pointerType === "mouse") showLabel(key, text, shortcut, center(), lift, false);
    },
    onPointerLeave: (e: PointerEvent) => {
      if (e.pointerType === "mouse") hideLabel();
    },
    onFocus: () => {
      if (!pointerFocus.current) showLabel(key, text, shortcut, center(), lift, true);
    },
    onBlur: hideLabel,
    onPointerDown: () => { pointerFocus.current = true; },
  });

  return {
    rootRef, btnRefs, trayBtnRefs, sizerRef, width, trayGroup, trayW, trayX,
    openGroup, focusId, setFocusId, labelData, labelVisible, pointerFocus,
    draggedAt, shownMember, slotCenter, isRtl, onItemClick, onMemberClick,
    onKeyDown, onTrayKeyDown, hoverProps, hideLabel,
  };
}

export type DockState = ReturnType<typeof useDock>;
