import { useRef, type KeyboardEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import {
  ACCENT_BG, isSoldOut,
  type ProductGalleryColor, type ProductGalleryLabels, type ProductGallerySize,
} from "./types";

export function RollingText({ value, className = "" }: { value: string; className?: string }) {
  const reduced = useReducedMotion();
  return (
    <span className={`relative inline-grid overflow-hidden align-bottom ${className}`}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={reduced ? { opacity: 0 } : { y: "70%", opacity: 0, filter: "blur(3px)" }}
          animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
          exit={reduced ? { opacity: 0 } : { y: "-70%", opacity: 0, filter: "blur(3px)" }}
          transition={pickTransition(reduced, motionTokens.spring.responsive)}
          className="col-start-1 row-start-1 whitespace-nowrap"
        >
          <bdi dir="ltr">{value}</bdi>
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function roving(
  e: KeyboardEvent, count: number, current: number,
  select: (i: number) => void, focus: (i: number) => void,
  skip?: (i: number) => boolean,
) {
  const rtl = getComputedStyle(e.currentTarget as HTMLElement).direction === "rtl";
  const nextKey = rtl ? "ArrowLeft" : "ArrowRight";
  const prevKey = rtl ? "ArrowRight" : "ArrowLeft";
  let target: number | null = null;
  const step = (from: number, dir: number) => {
    let i = from;
    for (let n = 0; n < count; n++) {
      i = (i + dir + count) % count;
      if (!skip?.(i)) return i;
    }
    return from;
  };
  if (e.key === nextKey || e.key === "ArrowDown") target = step(current, 1);
  else if (e.key === prevKey || e.key === "ArrowUp") target = step(current, -1);
  else if (e.key === "Home") target = step(-1, 1);
  else if (e.key === "End") target = step(count, -1);
  if (target === null) return;
  e.preventDefault();
  select(target);
  focus(target);
}

export function ThumbRail({ color, index, labels, uid, aspectRatio, onSelect }: {
  color: ProductGalleryColor; index: number; labels: ProductGalleryLabels;
  uid: string; aspectRatio: number; onSelect: (i: number) => void;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const reduced = useReducedMotion();
  return (
    <div role="tablist" aria-label={labels.photo}
      className="flex shrink-0 flex-row gap-2 @min-[521px]:flex-col">
      {color.images.map((img, i) => (
        <button key={`${color.value}-${i}`} ref={(el) => { refs.current[i] = el; }}
          type="button" role="tab" tabIndex={i === index ? 0 : -1}
          aria-selected={i === index}
          aria-label={`${labels.photo} ${i + 1}: ${img.alt}`}
          onClick={() => onSelect(i)}
          onKeyDown={(e) => roving(e, color.images.length, i, onSelect, (t) => refs.current[t]?.focus())}
          style={{ aspectRatio }}
          className={`relative w-14 shrink-0 rounded-[12px] bg-surface-muted outline-none transition-opacity duration-200 @min-[521px]:w-16 ${i === index ? "opacity-100" : "opacity-[0.64] hover:opacity-100"} focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)]`}>
          <span className="absolute inset-0 overflow-hidden rounded-[12px]">
            <motion.img key={color.value} src={img.src} srcSet={img.srcSet} alt="" aria-hidden="true"
              loading="lazy" decoding="async" draggable={false}
              initial={reduced ? { opacity: 0 } : { opacity: 0, filter: "blur(6px)" }}
              animate={{ opacity: 1, filter: "blur(0px)" }}
              transition={pickTransition(reduced, { duration: 0.35, ease: motionTokens.ease.standard })}
              className="h-full w-full object-cover" />
          </span>
          {i === index && (
            <motion.span layoutId={`${uid}-thumb`} aria-hidden="true"
              transition={pickTransition(reduced, motionTokens.spring.responsive)}
              className="pointer-events-none absolute -inset-[3px] rounded-[14px] border-2"
              style={{ borderColor: ACCENT_BG }} />
          )}
        </button>
      ))}
    </div>
  );
}

export function Swatches({ colors, value, labels, uid, onSelect }: {
  colors: ProductGalleryColor[]; value: string; labels: ProductGalleryLabels;
  uid: string; onSelect: (v: string) => void;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const reduced = useReducedMotion();
  const current = Math.max(0, colors.findIndex((c) => c.value === value));
  return (
    <div role="radiogroup" aria-label={labels.color} className="flex items-center gap-3">
      {colors.map((c, i) => (
        <button key={c.value} ref={(el) => { refs.current[i] = el; }} type="button" role="radio"
          aria-checked={c.value === value} aria-label={c.label}
          tabIndex={i === current ? 0 : -1}
          onClick={() => onSelect(c.value)}
          onKeyDown={(e) => roving(e, colors.length, i, (t) => onSelect(colors[t]!.value), (t) => refs.current[t]?.focus())}
          className="relative size-8 shrink-0 rounded-full outline-none @max-[520px]:size-11 focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)] focus-visible:ring-offset-2">
          <span aria-hidden="true" className="absolute inset-0 rounded-full shadow-[inset_0_0_0_1px_oklch(0%_0_0/0.12)]"
            style={{ background: c.swatch }} />
          {c.value === value && (
            <motion.span layoutId={`${uid}-swatch`} aria-hidden="true"
              transition={pickTransition(reduced, motionTokens.spring.responsive)}
              className="pointer-events-none absolute -inset-[5px] rounded-full border-2"
              style={{ borderColor: ACCENT_BG }} />
          )}
        </button>
      ))}
    </div>
  );
}

export function Sizes({ sizes, color, value, labels, uid, onSelect }: {
  sizes: ProductGallerySize[]; color: string; value: string | null;
  labels: ProductGalleryLabels; uid: string; onSelect: (v: string) => void;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const reduced = useReducedMotion();
  const firstEnabled = sizes.findIndex((s) => !isSoldOut(s, color));
  const selected = sizes.findIndex((s) => s.value === value);
  const tabbable = selected >= 0 ? selected : firstEnabled;
  return (
    <div role="radiogroup" aria-label={labels.size} className="grid grid-cols-3 gap-2">
      {sizes.map((s, i) => {
        const out = isSoldOut(s, color);
        const active = s.value === value;
        return (
          <button key={s.value} ref={(el) => { refs.current[i] = el; }} type="button" role="radio"
            aria-checked={active} aria-disabled={out || undefined}
            aria-label={out ? `${s.label}, ${labels.soldOut}` : undefined}
            tabIndex={!out && i === tabbable ? 0 : -1}
            onClick={() => { if (!out) onSelect(s.value); }}
            onKeyDown={(e) => roving(e, sizes.length, i, (t) => onSelect(sizes[t]!.value),
              (t) => refs.current[t]?.focus(), (t) => isSoldOut(sizes[t]!, color))}
            className={`relative h-[38px] rounded-[14px] text-[13px] font-medium outline-none transition-colors duration-200 @max-[520px]:h-11 focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)] ${
              out
                ? "cursor-not-allowed bg-surface-muted text-muted line-through decoration-muted/70"
                : active
                  ? "text-white"
                  : "border border-border bg-surface text-foreground hover:border-border-strong"
            }`}>
            {active && !out && (
              <motion.span layoutId={`${uid}-size`} aria-hidden="true"
                transition={pickTransition(reduced, motionTokens.spring.responsive)}
                className="absolute inset-0 rounded-[14px]" style={{ background: ACCENT_BG }} />
            )}
            <span className="relative z-10"><bdi dir="ltr">{s.label}</bdi></span>
          </button>
        );
      })}
    </div>
  );
}
