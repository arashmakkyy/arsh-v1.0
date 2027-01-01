import { useEffect, useRef } from "react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { X } from "lucide-react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { ArticleHero } from "./hero";
import type { ArticleItem } from "./types";

export interface SheetRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface SheetProps {
  item: ArticleItem;
  origin: SheetRect;
  target: SheetRect;
  ratio: number;
  closing: boolean;
  reduced: boolean;
  closeLabel: string;
  onRequestClose: () => void;
  onClosed: () => void;
}

const MORPH = { type: "spring", stiffness: 300, damping: 34, mass: 1 } as const;

export function ArticleSheet({
  item,
  origin,
  target,
  ratio,
  closing,
  reduced,
  closeLabel,
  onRequestClose,
  onClosed,
}: SheetProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const progress = useMotionValue(0);
  const pullY = useMotionValue(0);
  const liftY = useTransform(pullY, (v) => v * 0.55);
  const liftScale = useTransform(pullY, (v) => 1 - Math.min(v / 1600, 0.1));
  const drag = useRef<{ startY: number; startT: number; active: boolean; lastY: number; lastT: number } | null>(null);
  const wheelPull = useRef(0);
  const wheelTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const t = window.setTimeout(() => closeRef.current?.focus({ preventScroll: true }), 60);
    return () => window.clearTimeout(t);
  }, []);

  const settlePull = (velocity: number) => {
    const dy = pullY.get();
    if (dy > 130 || velocity > 0.55) {
      onRequestClose();
    } else {
      animate(pullY, 0, motionTokens.spring.responsive);
    }
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest("button, a")) return;
    if ((scrollerRef.current?.scrollTop ?? 0) > 0) return;
    drag.current = { startY: e.clientY, startT: performance.now(), active: false, lastY: e.clientY, lastT: performance.now() };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dy = e.clientY - d.startY;
    if (!d.active && dy > 6) {
      d.active = true;
      scrollerRef.current?.setPointerCapture(e.pointerId);
    }
    if (d.active) {
      pullY.set(Math.max(0, dy));
      d.lastY = e.clientY;
      d.lastT = performance.now();
    }
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d?.active) return;
    const dt = Math.max(1, performance.now() - d.lastT);
    settlePull((e.clientY - d.lastY) / dt);
  };
  const onWheel = (e: React.WheelEvent) => {
    if ((scrollerRef.current?.scrollTop ?? 0) > 0 || e.deltaY >= 0) return;
    wheelPull.current = Math.min(240, wheelPull.current - e.deltaY);
    pullY.set(wheelPull.current);
    window.clearTimeout(wheelTimer.current);
    if (wheelPull.current > 150) {
      wheelPull.current = 0;
      onRequestClose();
      return;
    }
    wheelTimer.current = window.setTimeout(() => {
      wheelPull.current = 0;
      animate(pullY, 0, motionTokens.spring.responsive);
    }, 140);
  };
  const onScroll = () => {
    const el = scrollerRef.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    progress.set(max > 0 ? Math.min(1, el.scrollTop / max) : 0);
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      onRequestClose();
      return;
    }
    if (e.key !== "Tab") return;
    const root = scrollerRef.current?.parentElement;
    if (!root) return;
    const focusables = root.querySelectorAll<HTMLElement>(
      'button, a[href], [tabindex]:not([tabindex="-1"])',
    );
    if (focusables.length === 0) return;
    const first = focusables[0]!;
    const last = focusables[focusables.length - 1]!;
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const rect = closing ? origin : target;
  return (
    <motion.div className="absolute inset-0" style={{ y: liftY, scale: liftScale }}>
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby={`arsh-article-title-${item.id}`}
        initial={
          reduced
            ? { ...target, borderRadius: 32, opacity: 0 }
            : { ...origin, borderRadius: 24, opacity: 1 }
        }
        animate={{ ...rect, borderRadius: closing ? 24 : 32, opacity: reduced && closing ? 0 : 1 }}
        transition={pickTransition(reduced, MORPH, motionTokens.reduced.fade)}
        onAnimationComplete={() => {
          if (closing) onClosed();
        }}
        onKeyDown={onKeyDown}
        className="absolute overflow-hidden bg-surface shadow-[0_16px_36px_-10px_oklch(0%_0_0/0.16),0_2px_6px_-2px_oklch(0%_0_0/0.05)] [container-type:inline-size]"
        style={{ left: 0, top: 0 }}
      >
        <div
          ref={scrollerRef}
          onScroll={onScroll}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onWheel={onWheel}
          className="absolute inset-0 overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <div style={{ aspectRatio: ratio }} className="w-full shrink-0">
            <ArticleHero item={item} variant="sheet" titleId={`arsh-article-title-${item.id}`} />
          </div>
          <motion.div
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 28 }}
            animate={{ opacity: closing ? 0 : 1, y: 0 }}
            transition={{
              ...pickTransition(reduced, motionTokens.spring.gentle),
              delay: closing || reduced ? 0 : 0.16,
            }}
            className="px-12 pt-7 pb-14 @max-[520px]:px-[23px]"
          >
            <article className="mx-auto max-w-[584px] text-[13px] leading-[1.6] text-foreground [&_blockquote]:my-6 [&_blockquote]:border-s-2 [&_blockquote]:border-(--accent) [&_blockquote]:ps-4 [&_blockquote]:text-[18px] [&_blockquote]:leading-[1.45] [&_p]:mt-[18px] [&_p]:text-text-secondary [&_p:first-of-type]:mt-0">
              {item.body}
            </article>
          </motion.div>
        </div>
        <motion.span
          aria-hidden
          style={{ scaleX: progress }}
          className="absolute start-0 top-0 z-10 block h-[3px] w-full origin-left bg-(--accent) rtl:origin-right"
        />
        <motion.button
          ref={closeRef}
          type="button"
          aria-label={closeLabel}
          onClick={onRequestClose}
          initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
          animate={{ opacity: closing ? 0 : 1, scale: 1 }}
          transition={{
            ...pickTransition(reduced, motionTokens.spring.snappy),
            delay: closing || reduced ? 0 : 0.3,
          }}
          className="absolute end-3.5 top-3.5 z-10 grid size-11 cursor-pointer place-items-center rounded-[14px] bg-surface text-foreground shadow-[0_1px_3px_oklch(0%_0_0/0.14)] transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--accent)"
        >
          <X size={18} aria-hidden />
        </motion.button>
      </motion.div>
    </motion.div>
  );
}
