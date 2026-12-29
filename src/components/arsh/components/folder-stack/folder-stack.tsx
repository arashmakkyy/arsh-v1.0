"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { closedPose, openPose, previewPose, stageScale } from "./poses";
import { FolderBack, FolderFront, FolderLabel, PreviewChrome } from "./parts";

export interface FolderStackItem {
  id: string;
  src: string;
  alt: string;
  title?: string;
}

export interface FolderStackProps {
  items: FolderStackItem[];
  label: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  openOnHover?: boolean;
  onPreview?: (item: FolderStackItem | null) => void;
  maxVisible?: number;
  className?: string;
}


export function FolderStack({
  items,
  label,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  openOnHover = true,
  onPreview,
  maxVisible = 5,
  className,
}: FolderStackProps) {
  const reduced = useReducedMotion();
  const [uncontrolled, setUncontrolled] = useState(defaultOpen);
  const [pinned, setPinned] = useState(false);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [active, setActive] = useState<number | null>(null);
  const [width, setWidth] = useState(0);
  const [rtl, setRtl] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const closeRef = useRef<HTMLButtonElement>(null);
  const listId = useId();

  const open = openProp ?? uncontrolled;
  const visible = items.slice(0, Math.max(1, maxVisible));
  const center = (visible.length - 1) / 2;
  const s = stageScale(width);
  const dir = rtl ? -1 : 1;
  const previewItem = visible.find((i) => i.id === previewId) ?? null;

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    setRtl(getComputedStyle(el).direction === "rtl");
    const ro = new ResizeObserver(([entry]) => {
      if (entry) setWidth(entry.contentRect.width);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (previewItem) closeRef.current?.focus();
  }, [previewItem]);

  const setOpen = (next: boolean) => {
    if (openProp === undefined) setUncontrolled(next);
    onOpenChange?.(next);
  };

  const closePreview = () => {
    const idx = visible.findIndex((i) => i.id === previewId);
    setPreviewId(null);
    onPreview?.(null);
    if (idx >= 0) cardRefs.current[idx]?.focus();
  };

  const toggle = () => {
    if (previewItem) return;
    if (!open) {
      setPinned(true);
      setOpen(true);
    } else if (!pinned) {
      setPinned(true);
    } else {
      setPinned(false);
      setOpen(false);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      if (previewItem) closePreview();
      else if (open) {
        setPinned(false);
        setOpen(false);
      }
      return;
    }
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    const idx = cardRefs.current.findIndex((el) => el === document.activeElement);
    if (idx < 0) return;
    e.preventDefault();
    const step = (e.key === "ArrowRight" ? 1 : -1) * dir;
    const next = Math.min(visible.length - 1, Math.max(0, idx + step));
    cardRefs.current[next]?.focus();
  };

  const cardTransition = (d: number) =>
    pickTransition(
      reduced,
      open || previewItem
        ? { type: "spring", stiffness: 300, damping: 26, delay: Math.abs(d) * 0.035 }
        : { type: "spring", stiffness: 320, damping: 36 },
      motionTokens.reduced.instant,
    );

  return (
    <div
      ref={rootRef}
      onKeyDown={onKeyDown}
      onPointerEnter={(e) => {
        if (openOnHover && e.pointerType === "mouse" && !previewItem) setOpen(true);
      }}
      onPointerLeave={(e) => {
        if (openOnHover && e.pointerType === "mouse" && !pinned && !previewItem) {
          setOpen(false);
          setActive(null);
        }
      }}
      className={`relative w-full overflow-hidden ${className ?? ""}`}
      style={{ height: "var(--folder-stack-height, 400px)" }}
    >
      <FolderBack open={open || !!previewItem} reduced={reduced} />

      {/* fanned files */}
      <div id={listId} inert={!open && !previewItem} className="absolute inset-0">
        {visible.map((item, i) => {
          const d = i - center;
          const isPreview = item.id === previewId;
          const pose = isPreview
            ? previewPose(s, Math.min(1, Math.max(0.55, (width || 520) / 300)))
            : open && !previewItem
              ? openPose(
                  d,
                  s,
                  active === i ? 14 : 0,
                  active === null || active === i ? 0 : (i > active ? 9 : -9) * dir,
                )
              : closedPose(d, s);
          return (
            <motion.div
              key={item.id}
              initial={false}
              animate={{
                x: pose.x * dir,
                y: pose.y,
                rotate: pose.rotate * dir,
                scale: pose.scale,
              }}
              transition={cardTransition(d)}
              className="absolute top-[calc(100%-285px)] start-[calc(50%-100px)] h-[250px] w-[200px] overflow-hidden rounded-[22px] bg-surface-muted shadow-[0_0_0_1px_oklch(from_var(--foreground)_l_c_h/0.06),0_10px_30px_oklch(from_var(--foreground)_l_c_h/0.14)]"
              style={{ zIndex: isPreview ? 50 : 10 + (visible.length - Math.abs(d)) }}
            >
              <img
                src={item.src}
                alt={item.alt}
                draggable={false}
                decoding="async"
                className="h-full w-full object-cover"
              />
              {open && !previewItem && (
                <button
                  ref={(el) => {
                    cardRefs.current[i] = el;
                  }}
                  type="button"
                  aria-label={`Preview ${item.title ?? item.alt}`}
                  onClick={() => {
                    setPreviewId(item.id);
                    onPreview?.(item);
                  }}
                  onPointerEnter={() => setActive(i)}
                  onPointerLeave={() => setActive(null)}
                  onFocus={() => setActive(i)}
                  onBlur={() => setActive(null)}
                  className="absolute inset-0 cursor-pointer rounded-[22px] outline-none focus-visible:ring-2 focus-visible:ring-accent"
                />
              )}
            </motion.div>
          );
        })}
      </div>

      <FolderFront open={open || !!previewItem} reduced={reduced} />

      {/* folder trigger */}
      <button
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={`${label}, ${items.length} files`}
        onClick={toggle}
        className="absolute bottom-[52px] start-1/2 z-30 h-[126px] w-[200px] -translate-x-1/2 cursor-pointer rounded-[18px] outline-none rtl:translate-x-1/2 focus-visible:ring-2 focus-visible:ring-accent"
      />

      <FolderLabel label={label} count={items.length} />

      {/* preview scrim + dialog chrome */}
      <AnimatePresence>
        {previewItem && (
          <PreviewChrome
            title={previewItem.title ?? previewItem.alt}
            reduced={reduced}
            closeRef={closeRef}
            onClose={closePreview}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
