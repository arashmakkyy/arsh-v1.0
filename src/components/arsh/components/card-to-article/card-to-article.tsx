import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { ArticleHero } from "./hero";
import { ArticleSheet, type SheetRect } from "./sheet";
import type { CardToArticleProps } from "./types";

interface OpenState {
  id: string;
  origin: SheetRect;
  target: SheetRect;
  ratio: number;
  closing: boolean;
}

function sheetTarget(): SheetRect {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const marginX = vw < 640 ? 8 : 24;
  const marginY = vw < 640 ? 12 : 24;
  const width = Math.min(680, vw - marginX * 2);
  return {
    x: (vw - width) / 2,
    y: marginY,
    width,
    height: vh - marginY * 2,
  };
}

/**
 * Story cards that open into full articles with one seamless morph and
 * shrink back into their exact slot when dragged down.
 */
export function CardToArticle({
  items,
  value,
  defaultValue = null,
  onValueChange,
  aspectRatio,
  closeLabel = "Close article",
  className,
}: CardToArticleProps) {
  const reduced = useReducedMotion() ?? false;
  const rootRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef(new Map<string, HTMLButtonElement>());
  const [uncontrolled, setUncontrolled] = useState<string | null>(defaultValue);
  const openId = value !== undefined ? value : uncontrolled;
  const [open, setOpen] = useState<OpenState | null>(null);

  const ratioFor = useCallback(() => {
    if (aspectRatio) return aspectRatio;
    const w = rootRef.current?.clientWidth ?? 680;
    return w < 520 ? 3 / 4 : 4 / 3;
  }, [aspectRatio]);

  const openItem = useCallback(
    (id: string) => {
      const card = cardRefs.current.get(id);
      if (!card) return;
      const r = card.getBoundingClientRect();
      setOpen({
        id,
        origin: { x: r.x, y: r.y, width: r.width, height: r.height },
        target: sheetTarget(),
        ratio: ratioFor(),
        closing: false,
      });
      if (value === undefined) setUncontrolled(id);
      onValueChange?.(id);
    },
    [onValueChange, ratioFor, value],
  );

  const requestClose = useCallback(() => {
    setOpen((prev) => {
      if (!prev || prev.closing) return prev;
      const card = cardRefs.current.get(prev.id);
      const r = card?.getBoundingClientRect();
      return {
        ...prev,
        closing: true,
        origin: r ? { x: r.x, y: r.y, width: r.width, height: r.height } : prev.origin,
      };
    });
    if (value === undefined) setUncontrolled(null);
    onValueChange?.(null);
  }, [onValueChange, value]);

  const finishClose = useCallback(() => {
    setOpen((prev) => {
      if (prev) cardRefs.current.get(prev.id)?.focus({ preventScroll: true });
      return null;
    });
  }, []);

  // Controlled open/close from outside.
  useEffect(() => {
    if (openId && open?.id !== openId) openItem(openId);
    if (!openId && open && !open.closing) requestClose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openId]);

  // Page scroll lock, keeping the scrollbar's space so nothing shifts.
  useEffect(() => {
    if (!open) return;
    const doc = document.documentElement;
    const scrollbar = window.innerWidth - doc.clientWidth;
    const prevOverflow = document.body.style.overflow;
    const prevPad = document.body.style.paddingInlineEnd;
    document.body.style.overflow = "hidden";
    if (scrollbar > 0) document.body.style.paddingInlineEnd = `${scrollbar}px`;
    const onResize = () =>
      setOpen((prev) => (prev && !prev.closing ? { ...prev, target: sheetTarget() } : prev));
    window.addEventListener("resize", onResize);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.style.paddingInlineEnd = prevPad;
      window.removeEventListener("resize", onResize);
    };
  }, [open !== null]); // eslint-disable-line react-hooks/exhaustive-deps

  const ratio = aspectRatio ?? undefined;
  const openArticle = open ? items.find((i) => i.id === open.id) : undefined;

  return (
    <div ref={rootRef} className={`@container ${className ?? ""}`}>
      <ul className="grid list-none grid-cols-2 gap-[clamp(10px,2.35cqw,16px)] p-0">
        {items.map((item) => (
          <li key={item.id} className="relative rounded-[26px]">
            <button
              ref={(el) => {
                if (el) cardRefs.current.set(item.id, el);
                else cardRefs.current.delete(item.id);
              }}
              type="button"
              aria-haspopup="dialog"
              aria-expanded={open?.id === item.id && !open.closing}
              aria-label={item.title}
              onClick={() => openItem(item.id)}
              style={ratio ? { aspectRatio: ratio } : undefined}
              className={`block w-full cursor-pointer overflow-hidden rounded-[24px] bg-surface-muted p-0 text-start transition-transform duration-200 hover:scale-[1.01] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--accent) ${
                ratio ? "" : "aspect-[4/3] @max-[520px]:aspect-[3/4]"
              } ${open?.id === item.id ? "invisible" : ""}`}
            >
              <ArticleHero item={item} variant="card" />
            </button>
          </li>
        ))}
      </ul>
      {open && openArticle
        ? createPortal(
            <div className="fixed inset-0 z-50">
              <motion.div
                aria-hidden
                initial={{ opacity: 0 }}
                animate={{ opacity: open.closing ? 0 : 1 }}
                transition={pickTransition(reduced, { duration: 0.35, ease: motionTokens.ease.enter })}
                onClick={requestClose}
                className="absolute inset-0 bg-[color-mix(in_oklab,var(--background)_55%,transparent)] backdrop-blur-[6px]"
              />
              <ArticleSheet
                item={openArticle}
                origin={open.origin}
                target={open.target}
                ratio={open.ratio}
                closing={open.closing}
                reduced={reduced}
                closeLabel={closeLabel}
                onRequestClose={requestClose}
                onClosed={finishClose}
              />
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
