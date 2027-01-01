import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import type { ProductGalleryImage, ProductGalleryLabels } from "./types";

export interface ViewerRect { x: number; y: number; w: number; h: number }

export function Viewer({ images, index, zoom, aspectRatio, label, labels, from, onIndex, onClose }: {
  images: ProductGalleryImage[]; index: number; zoom: number; aspectRatio: number;
  label: string; labels: ProductGalleryLabels; from: ViewerRect | null;
  onIndex: (i: number) => void; onClose: () => void;
}) {
  const reduced = useReducedMotion();
  const [zoomed, setZoomed] = useState(false);
  const [closing, setClosing] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");
  const [vp, setVp] = useState(() => ({ w: innerWidth, h: innerHeight }));
  const closeRef = useRef<HTMLButtonElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onResize = () => setVp({ w: innerWidth, h: innerHeight });
    addEventListener("resize", onResize);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => { removeEventListener("resize", onResize); document.body.style.overflow = prevOverflow; };
  }, []);

  const close = useCallback(() => {
    if (reduced || !from) { onClose(); return; }
    setClosing(true);
    setTimeout(onClose, 340);
  }, [reduced, from, onClose]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const rtl = rootRef.current && getComputedStyle(rootRef.current).direction === "rtl";
      if (e.key === "Escape") { if (zoomed) setZoomed(false); else close(); }
      else if (e.key === (rtl ? "ArrowLeft" : "ArrowRight")) onIndex(Math.min(images.length - 1, index + 1));
      else if (e.key === (rtl ? "ArrowRight" : "ArrowLeft")) onIndex(Math.max(0, index - 1));
      else if (e.key === "Tab") {
        const btns = [...(rootRef.current?.querySelectorAll<HTMLButtonElement>("button:not([disabled])") ?? [])];
        if (!btns.length) return;
        const first = btns[0]!, last = btns[btns.length - 1]!;
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [zoomed, close, index, images.length, onIndex]);

  const pad = vp.w < 640 ? 12 : 48;
  const availW = vp.w - pad * 2, availH = vp.h - 128;
  const frameW = Math.min(availW, availH * aspectRatio);
  const frameH = frameW / aspectRatio;
  const target = { x: (vp.w - frameW) / 2, y: 64 + (availH - frameH) / 2, w: frameW, h: frameH };
  const img = images[index] ?? images[0]!;
  const circle = "grid size-10 shrink-0 place-items-center rounded-full border border-border bg-surface text-foreground outline-none transition hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)] disabled:opacity-35 disabled:hover:bg-surface";

  return createPortal(
    <motion.div ref={rootRef} role="dialog" aria-modal="true"
      aria-label={`${label} ${labels.viewer}`}
      initial={{ opacity: 0 }} animate={{ opacity: closing ? 0 : 1 }}
      transition={pickTransition(reduced, { duration: 0.25, ease: motionTokens.ease.standard })}
      className="fixed inset-0 z-50 bg-background text-foreground">
      <div className="absolute inset-x-0 top-0 flex h-16 items-center justify-between px-4 sm:px-6">
        <span aria-hidden="true" className="text-[13px] font-medium tabular-nums">
          <bdi dir="ltr">{index + 1} / {images.length}</bdi>
        </span>
        <span aria-hidden="true" className="absolute start-1/2 -translate-x-1/2 text-[12px] text-muted rtl:translate-x-1/2">
          {zoomed ? labels.panHint : labels.zoomHint}
        </span>
        <button ref={closeRef} type="button" aria-label={labels.close} onClick={close} className={circle}>
          <X size={18} strokeWidth={1.5} aria-hidden="true" />
        </button>
      </div>
      <span role="status" className="sr-only">
        {`${labels.photo} ${index + 1} ${labels.of} ${images.length}: ${img.alt}`}
      </span>
      <motion.button type="button" aria-label={`${img.alt}. ${zoomed ? labels.panHint : labels.zoomHint}`}
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setOrigin(`${((e.clientX - r.x) / r.width) * 100}% ${((e.clientY - r.y) / r.height) * 100}%`);
          setZoomed((z) => !z);
        }}
        onPointerMove={(e) => {
          if (!zoomed || e.pointerType !== "mouse") return;
          const r = e.currentTarget.getBoundingClientRect();
          setOrigin(`${((e.clientX - r.x) / r.width) * 100}% ${((e.clientY - r.y) / r.height) * 100}%`);
        }}
        initial={reduced || !from
          ? { x: target.x, y: target.y, width: target.w, height: target.h, opacity: 0 }
          : { x: from.x, y: from.y, width: from.w, height: from.h, opacity: 1 }}
        animate={closing && from
          ? { x: from.x, y: from.y, width: from.w, height: from.h, opacity: 1 }
          : { x: target.x, y: target.y, width: target.w, height: target.h, opacity: 1 }}
        transition={pickTransition(reduced, motionTokens.spring.gentle)}
        className={`absolute start-0 top-0 overflow-hidden rounded-[22px] bg-surface-muted outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)] ${zoomed ? "cursor-zoom-out" : "cursor-zoom-in"}`}>
        <motion.img key={img.src} src={img.src} srcSet={img.srcSet} alt="" aria-hidden="true"
          draggable={false} decoding="async"
          initial={{ opacity: 0.4 }} animate={{ opacity: 1, scale: zoomed ? zoom : 1 }}
          transition={pickTransition(reduced, motionTokens.spring.smooth)}
          style={{ transformOrigin: origin }}
          className="h-full w-full object-cover" />
      </motion.button>
      <div className="absolute inset-x-0 bottom-0 flex h-16 items-center justify-center gap-4">
        <button type="button" aria-label={labels.previous} disabled={index === 0}
          onClick={() => onIndex(index - 1)} className={circle}>
          <ChevronLeft size={18} strokeWidth={1.5} aria-hidden="true" className="rtl:-scale-x-100" />
        </button>
        <span aria-hidden="true" className="flex items-center gap-1.5">
          {images.map((_, i) => (
            <motion.span key={i} animate={{ width: i === index ? 16 : 6 }}
              transition={pickTransition(reduced, motionTokens.spring.responsive)}
              className={`h-1.5 rounded-full ${i === index ? "bg-foreground" : "bg-muted/40"}`} />
          ))}
        </span>
        <button type="button" aria-label={labels.next} disabled={index === images.length - 1}
          onClick={() => onIndex(index + 1)} className={circle}>
          <ChevronRight size={18} strokeWidth={1.5} aria-hidden="true" className="rtl:-scale-x-100" />
        </button>
      </div>
    </motion.div>,
    document.body,
  );
}
