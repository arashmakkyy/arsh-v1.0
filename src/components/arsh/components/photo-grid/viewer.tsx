import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ChevronLeft, ChevronRight, Heart } from "lucide-react";
import { useEffect, useRef } from "react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { accentInk, GlassButton, RollingNumber, type GridPhoto, type PhotoGridLabels } from "./parts";

export interface ViewerOrigin { x: number; y: number; width: number; height: number }

interface ViewerProps {
  photos: GridPhoto[];
  index: number;
  favorites: ReadonlySet<string>;
  labels: PhotoGridLabels;
  size: { width: number; height: number };
  origin: ViewerOrigin | null;
  rtl: boolean;
  onClose: () => void;
  onIndex: (index: number) => void;
  onToggleFavorite: (id: string) => void;
}

export function PhotoViewer({ photos, index, favorites, labels, size, origin, rtl, onClose, onIndex, onToggleFavorite }: ViewerProps) {
  const reduced = useReducedMotion();
  const dialogRef = useRef<HTMLDivElement>(null);
  const photo = photos[index] ?? photos[0];
  const narrow = size.width < 480;
  const stageTop = 60;
  const stripHeight = narrow ? 60 : 64;
  const stageHeight = Math.max(120, size.height - stageTop - stripHeight);
  const fit = (p: GridPhoto) => {
    const scale = Math.min((size.width - 32) / p.width, (stageHeight - 24) / p.height);
    return { width: Math.round(p.width * scale), height: Math.round(p.height * scale) };
  };
  const current = photo ? fit(photo) : { width: 0, height: 0 };
  const grow = origin && !reduced
    ? {
        x: origin.x + origin.width / 2 - size.width / 2,
        y: origin.y + origin.height / 2 - (stageTop + stageHeight / 2),
        scale: origin.width / Math.max(1, current.width),
      }
    : { x: 0, y: 0, scale: reduced ? 1 : 0.96 };

  useEffect(() => { dialogRef.current?.focus(); }, []);

  if (!photo) return null;
  const favorite = favorites.has(photo.id);
  const go = (next: number) => onIndex(Math.min(photos.length - 1, Math.max(0, next)));

  return (
    <motion.div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={labels.viewer}
      tabIndex={-1}
      className="absolute inset-0 z-30 overflow-hidden outline-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={pickTransition(reduced, { duration: 0.22 })}
      onKeyDown={(event) => {
        const forward = rtl ? "ArrowLeft" : "ArrowRight";
        const back = rtl ? "ArrowRight" : "ArrowLeft";
        if (event.key === "Escape") { event.preventDefault(); onClose(); }
        else if (event.key === forward) { event.preventDefault(); go(index + 1); }
        else if (event.key === back) { event.preventDefault(); go(index - 1); }
        else if (event.key === "Home") { event.preventDefault(); go(0); }
        else if (event.key === "End") { event.preventDefault(); go(photos.length - 1); }
      }}
    >
      <div aria-hidden="true" className="absolute inset-0 backdrop-blur-[24px] backdrop-saturate-[1.3]"
        style={{ background: "color-mix(in oklab, var(--surface) 24%, transparent)" }} />
      <motion.div aria-hidden="true" className="absolute inset-0 bg-surface"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        transition={pickTransition(reduced, { duration: 0.3 })} />

      {/* Stage */}
      <div className="absolute inset-x-0" style={{ top: stageTop, height: stageHeight }}>
        <motion.div
          className="absolute inset-0 touch-none"
          drag={!reduced}
          dragDirectionLock
          dragElastic={0.12}
          dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
          onDragEnd={(_, info) => {
            if (info.offset.y > 90 || info.velocity.y > 650) onClose();
            else if (Math.abs(info.offset.x) > 64 || Math.abs(info.velocity.x) > 550) {
              go(index + (info.offset.x * (rtl ? 1 : -1) > 0 ? 1 : -1));
            }
          }}
        >
          <motion.div
            className="absolute inset-0"
            initial={{ ...grow, opacity: reduced ? 0 : 1 }}
            animate={{ x: 0, y: 0, scale: 1, opacity: 1 }}
            exit={{ ...grow, opacity: reduced ? 0 : 1 }}
            transition={pickTransition(reduced, motionTokens.spring.gentle)}
          >
            {[index - 1, index, index + 1].map((i) => {
              const p = photos[i];
              if (!p) return null;
              const dims = fit(p);
              return (
                <motion.div
                  key={p.id}
                  className="absolute top-1/2 start-1/2 overflow-hidden rounded-[14px] bg-surface-muted"
                  style={{ width: dims.width, height: dims.height, marginTop: -dims.height / 2, marginInlineStart: -dims.width / 2 }}
                  animate={{ x: (i - index) * (size.width + 24) * (rtl ? -1 : 1) }}
                  transition={pickTransition(reduced, motionTokens.spring.smooth)}
                >
                  <img src={p.src} srcSet={p.srcSet} alt={p.alt} width={p.width} height={p.height}
                    draggable={false} className="h-full w-full object-cover" />
                </motion.div>
              );
            })}
          </motion.div>
        </motion.div>
      </div>

      {/* Bar */}
      <motion.div
        className="absolute inset-x-0 top-0 flex h-[60px] items-center justify-between gap-3 px-[10px]"
        initial={{ opacity: 0, y: reduced ? 0 : -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
        transition={pickTransition(reduced, { duration: 0.25 })}
      >
        <GlassButton aria-label={labels.back} onClick={onClose}>
          <ArrowLeft size={18} strokeWidth={1.5} className="rtl:-scale-x-100" />
        </GlassButton>
        <div className="min-w-0 flex-1 text-center">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={photo.id}
              initial={{ opacity: 0, filter: reduced ? "blur(0px)" : "blur(4px)" }}
              animate={{ opacity: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, filter: reduced ? "blur(0px)" : "blur(4px)" }}
              transition={pickTransition(reduced, { duration: 0.16 })}>
              <p className="truncate text-sm leading-[17.5px] font-medium text-foreground">
                <bdi>{photo.title}</bdi>
              </p>
              <p className="mt-0.5 flex items-center justify-center gap-1 text-xs leading-[17.4px] text-secondary">
                {photo.detail ? <><bdi dir="ltr">{photo.detail}</bdi><span aria-hidden="true">·</span></> : null}
                <span className="inline-flex items-center gap-1 tabular-nums" dir="ltr">
                  <RollingNumber value={index + 1} />
                  <span>{labels.of} {photos.length}</span>
                </span>
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
        <GlassButton aria-label={labels.favorite} aria-pressed={favorite} onClick={() => onToggleFavorite(photo.id)}>
          <motion.span
            key={String(favorite)}
            initial={reduced ? false : { scale: 0.6 }}
            animate={{ scale: 1 }}
            transition={pickTransition(reduced, motionTokens.spring.snappy)}
            className="grid place-items-center"
            style={favorite ? { color: accentInk } : undefined}
          >
            <Heart size={18} strokeWidth={1.5} fill={favorite ? "currentColor" : "none"} />
          </motion.span>
        </GlassButton>
      </motion.div>

      {/* Prev / next */}
      <div className="pointer-events-none absolute inset-x-[12px] flex -translate-y-1/2 items-center justify-between @max-[479px]:hidden [@media(hover:none)]:hidden"
        style={{ top: stageTop + stageHeight / 2 }}>
        <GlassButton aria-label={labels.previous} disabled={index === 0} onClick={() => go(index - 1)} className="pointer-events-auto">
          <ChevronLeft size={18} strokeWidth={1.5} className="rtl:-scale-x-100" />
        </GlassButton>
        <GlassButton aria-label={labels.next} disabled={index === photos.length - 1} onClick={() => go(index + 1)} className="pointer-events-auto">
          <ChevronRight size={18} strokeWidth={1.5} className="rtl:-scale-x-100" />
        </GlassButton>
      </div>

      {/* Filmstrip */}
      <motion.div
        role="slider"
        aria-label={labels.strip}
        aria-valuemin={1}
        aria-valuemax={photos.length}
        aria-valuenow={index + 1}
        aria-valuetext={`${photo.title}, ${index + 1} ${labels.of} ${photos.length}`}
        tabIndex={0}
        className="absolute inset-x-0 bottom-0 overflow-hidden outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--focus-outline)]"
        style={{
          height: stripHeight,
          maskImage: "linear-gradient(to right, transparent, black 14%, black 86%, transparent)",
          WebkitMaskImage: "linear-gradient(to right, transparent, black 14%, black 86%, transparent)",
        }}
        initial={{ opacity: 0, y: reduced ? 0 : 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
        transition={pickTransition(reduced, { duration: 0.25 })}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") { event.preventDefault(); go(index + (rtl ? -1 : 1)); }
          else if (event.key === "ArrowLeft") { event.preventDefault(); go(index + (rtl ? 1 : -1)); }
          else if (event.key === "Home") { event.preventDefault(); go(0); }
          else if (event.key === "End") { event.preventDefault(); go(photos.length - 1); }
        }}
        onPointerDown={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          const offset = (event.clientX - (rect.left + rect.width / 2)) * (rtl ? -1 : 1);
          go(index + Math.round(offset / 24));
        }}
      >
        {photos.map((p, i) => (
          <motion.span
            key={p.id}
            aria-hidden="true"
            className="absolute top-2 start-1/2 block size-10 overflow-hidden rounded-[8px] bg-surface-muted"
            style={{ marginInlineStart: -20 }}
            animate={{ x: (i - index) * 24 * (rtl ? -1 : 1), opacity: i === index ? 1 : 0.5 }}
            transition={pickTransition(reduced, motionTokens.spring.smooth)}
          >
            <img src={p.src} srcSet={p.srcSet} alt="" draggable={false} className="h-full w-full object-cover" />
          </motion.span>
        ))}
      </motion.div>
      <span role="status" className="sr-only">{photo.title}, {index + 1} {labels.of} {photos.length}</span>
    </motion.div>
  );
}
