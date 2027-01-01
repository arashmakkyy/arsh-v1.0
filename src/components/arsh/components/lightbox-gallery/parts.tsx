import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, ScanSearch, X } from "lucide-react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { fill, type LightboxImage, type LightboxLabels } from "./types";

const ghostBtn =
  "grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-foreground transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:pointer-events-none";
const navBtn =
  "absolute top-1/2 z-20 hidden size-11 -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-border-subtle bg-surface text-foreground shadow-[0_8px_24px_-8px_oklch(0_0_0/0.1),0_1px_3px_oklch(0_0_0/0.035)] transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:pointer-events-none min-[640px]:grid";

export function TopBar(props: {
  index: number;
  total: number;
  zoomed: boolean;
  labels: LightboxLabels;
  reduced: boolean;
  closeRef: React.RefObject<HTMLButtonElement | null>;
  onZoomToggle: () => void;
  onClose: () => void;
}) {
  const { labels } = props;
  return (
    <div className="relative z-20 flex h-14 items-center gap-3 ps-[22px] pe-3 min-[640px]:h-16">
      <p dir="ltr" className="flex items-baseline gap-1.5 text-[13px] text-secondary" aria-hidden="true">
        <span className="relative inline-block h-4 overflow-hidden tabular-nums">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={props.index}
              className="block leading-4"
              initial={props.reduced ? { opacity: 0 } : { y: 14, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={props.reduced ? { opacity: 0 } : { y: -14, opacity: 0 }}
              transition={pickTransition(props.reduced, motionTokens.spring.responsive)}
            >
              <bdi dir="ltr">{props.index + 1}</bdi>
            </motion.span>
          </AnimatePresence>
        </span>
        <span>{labels.of}</span>
        <span className="tabular-nums">
          <bdi dir="ltr">{props.total}</bdi>
        </span>
      </p>
      <div className="flex-1" />
      <button
        type="button"
        className={ghostBtn}
        aria-label={props.zoomed ? labels.zoomOut : labels.zoomIn}
        aria-pressed={props.zoomed}
        onClick={props.onZoomToggle}
      >
        <ScanSearch size={20} aria-hidden="true" />
      </button>
      <button
        type="button"
        ref={props.closeRef}
        className={ghostBtn}
        aria-label={labels.closeViewer}
        onClick={props.onClose}
      >
        <X size={20} aria-hidden="true" />
      </button>
    </div>
  );
}

export function NavButtons(props: {
  index: number;
  total: number;
  labels: LightboxLabels;
  onPrev: () => void;
  onNext: () => void;
}) {
  const first = props.index <= 0;
  const last = props.index >= props.total - 1;
  return (
    <>
      <button
        type="button"
        className={`${navBtn} start-4 ${first ? "opacity-0" : "opacity-100"}`}
        aria-label={props.labels.previousPhoto}
        disabled={first}
        onClick={props.onPrev}
      >
        <ChevronLeft size={20} aria-hidden="true" className="rtl:-scale-x-100" />
      </button>
      <button
        type="button"
        className={`${navBtn} end-4 ${last ? "opacity-0" : "opacity-100"}`}
        aria-label={props.labels.nextPhoto}
        disabled={last}
        onClick={props.onNext}
      >
        <ChevronRight size={20} aria-hidden="true" className="rtl:-scale-x-100" />
      </button>
    </>
  );
}

export function Captions(props: { image: LightboxImage; reduced: boolean }) {
  const { title, caption } = props.image;
  return (
    <div className="relative flex h-[50px] flex-col items-center justify-center px-5 text-center min-[640px]:h-[62px]">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={`${title ?? ""}|${caption ?? ""}`}
          initial={{ opacity: 0, y: props.reduced ? 0 : 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: props.reduced ? 0 : -4 }}
          transition={pickTransition(props.reduced, motionTokens.reduced.fade)}
        >
          {title ? (
            <p className="text-[13px] leading-[18px] font-medium text-foreground">
              <bdi>{title}</bdi>
            </p>
          ) : null}
          {caption ? (
            <p className="text-xs leading-4 text-muted">
              <bdi>{caption}</bdi>
            </p>
          ) : null}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export function ThumbStrip(props: {
  images: LightboxImage[];
  index: number;
  labels: LightboxLabels;
  onSelect: (index: number) => void;
}) {
  const stripRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = stripRef.current?.children[props.index] as HTMLElement | undefined;
    el?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [props.index]);
  return (
    <div
      ref={stripRef}
      role="group"
      aria-label={props.labels.allPhotos}
      className="relative flex h-[52px] items-start gap-1 overflow-x-auto px-[calc(50%-24px)] pt-0.5 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {props.images.map((image, i) => {
        const current = i === props.index;
        return (
          <button
            key={i}
            type="button"
            aria-label={fill(props.labels.showPhoto, { name: image.title ?? image.alt })}
            aria-current={current || undefined}
            onClick={() => props.onSelect(i)}
            className={`h-12 shrink-0 cursor-pointer overflow-hidden rounded-lg bg-surface-muted transition-[width,opacity] duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
              current ? "w-12 opacity-100" : "w-11 opacity-50 hover:opacity-80"
            }`}
          >
            <img src={image.src} alt="" loading="lazy" className="size-full object-cover" draggable={false} />
          </button>
        );
      })}
    </div>
  );
}
