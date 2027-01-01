import { useCallback, useEffect, useId, useRef, useState, type PointerEvent } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { Expand } from "lucide-react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { RollingText, Sizes, Swatches, ThumbRail } from "./parts";
import { Viewer, type ViewerRect } from "./viewer";
import {
  defaultLabels, isSoldOut,
  type ProductGalleryLabels, type ProductGalleryProps,
} from "./types";

export type {
  ProductGalleryColor, ProductGalleryImage, ProductGalleryLabels,
  ProductGalleryProps, ProductGallerySize,
} from "./types";
export { isSoldOut } from "./types";

const LENS = 176;

export function ProductGallery({
  colors, sizes, color: colorProp, defaultColor, onColorChange,
  size: sizeProp, defaultSize = null, onSizeChange,
  index: indexProp, defaultIndex = 0, onIndexChange,
  zoom = 2.4, magnifier = true, aspectRatio = 4 / 5,
  label = "Product photos", header, footer, labels: labelOverrides,
  className = "", ref,
}: ProductGalleryProps) {
  const labels: ProductGalleryLabels = { ...defaultLabels, ...labelOverrides };
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const reduced = useReducedMotion();
  const [colorState, setColorState] = useState(defaultColor ?? colors[0]?.value ?? "");
  const [sizeState, setSizeState] = useState<string | null>(defaultSize);
  const [indexState, setIndexState] = useState(defaultIndex);
  const [viewer, setViewer] = useState<ViewerRect | null>(null);
  const [lensOn, setLensOn] = useState(false);
  const [stageW, setStageW] = useState(0);
  const [rtl, setRtl] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ id: number; x: number; t: number; moved: boolean } | null>(null);
  const dragged = useRef(false);
  const [dragX, setDragX] = useState(0);

  const colorValue = colorProp ?? colorState;
  const color = colors.find((c) => c.value === colorValue) ?? colors[0]!;
  const size = sizeProp !== undefined ? sizeProp : sizeState;
  const index = Math.min(Math.max(indexProp ?? indexState, 0), color.images.length - 1);
  const img = color.images[index] ?? color.images[0]!;

  const lensX = useMotionValue(0);
  const lensY = useMotionValue(0);
  const springX = useSpring(lensX, { stiffness: 420, damping: 34, mass: 0.7 });
  const springY = useSpring(lensY, { stiffness: 420, damping: 34, mass: 0.7 });
  const lensPosX = useTransform(springX, (v) => v - LENS / 2);
  const lensPosY = useTransform(springY, (v) => v - LENS / 2);
  const lensImgX = useTransform(springX, (v) => -v * zoom + LENS / 2);
  const lensImgY = useTransform(springY, (v) => -v * zoom + LENS / 2);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      setStageW(el.clientWidth);
      setRtl(getComputedStyle(el).direction === "rtl");
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const setIndex = useCallback((i: number) => {
    const next = Math.min(Math.max(i, 0), color.images.length - 1);
    if (indexProp === undefined) setIndexState(next);
    onIndexChange?.(next);
  }, [color.images.length, indexProp, onIndexChange]);

  const setColor = (value: string) => {
    if (colorProp === undefined) setColorState(value);
    onColorChange?.(value);
    const entry = sizes?.find((s) => s.value === size);
    if (entry && isSoldOut(entry, value)) {
      if (sizeProp === undefined) setSizeState(null);
      onSizeChange?.(null);
    }
  };
  const setSize = (value: string) => {
    if (sizeProp === undefined) setSizeState(value);
    onSizeChange?.(value);
  };

  const openViewer = () => {
    const r = stageRef.current?.getBoundingClientRect();
    setViewer(r ? { x: r.x, y: r.y, w: r.width, h: r.height } : { x: 0, y: 0, w: 0, h: 0 });
  };

  const onPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    drag.current = { id: e.pointerId, x: e.clientX, t: performance.now(), moved: false };
    dragged.current = false;
  };
  const onPointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    const r = stageRef.current?.getBoundingClientRect();
    if (!r) return;
    if (magnifier && e.pointerType === "mouse") {
      lensX.set(e.clientX - r.x);
      lensY.set(e.clientY - r.y);
      if (!lensOn) setLensOn(true);
    }
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 6) { d.moved = true; dragged.current = true; }
    if (d.moved) {
      const sign = rtl ? -1 : 1;
      const beyond = (index === 0 && dx * sign > 0) || (index === color.images.length - 1 && dx * sign < 0);
      setDragX(beyond ? dx * 0.35 : dx);
    }
  };
  const endDrag = (e: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    drag.current = null;
    setDragX(0);
    if (!d?.moved) return;
    const dx = e.clientX - d.x;
    const velocity = dx / Math.max(1, performance.now() - d.t);
    const sign = rtl ? -1 : 1;
    if (dx * sign < -44 || velocity * sign < -0.45) setIndex(index + 1);
    else if (dx * sign > 44 || velocity * sign > 0.45) setIndex(index - 1);
  };

  const sign = rtl ? 1 : -1;
  return (
    <div ref={(el) => {
        rootRef.current = el;
        if (typeof ref === "function") ref(el);
        else if (ref) (ref as { current: HTMLDivElement | null }).current = el;
      }}
      className={`@container w-full text-foreground ${className}`}>
      <div className="flex flex-col gap-5 @min-[681px]:flex-row @min-[681px]:gap-6">
        <div className="flex flex-col-reverse gap-3 @min-[521px]:flex-row">
          <ThumbRail color={color} index={index} labels={labels} uid={uid}
            aspectRatio={aspectRatio} onSelect={setIndex} />
          <button ref={stageRef} type="button"
            aria-label={`${img.alt}. ${labels.photo} ${index + 1} ${labels.of} ${color.images.length}. ${labels.openFullscreen}`}
            onClick={() => { if (!dragged.current) openViewer(); }}
            onPointerDown={onPointerDown} onPointerMove={onPointerMove}
            onPointerUp={endDrag} onPointerCancel={endDrag}
            onPointerLeave={() => setLensOn(false)}
            onKeyDown={(e) => {
              const next = rtl ? "ArrowLeft" : "ArrowRight";
              const prev = rtl ? "ArrowRight" : "ArrowLeft";
              if (e.key === next) { e.preventDefault(); setIndex(index + 1); }
              else if (e.key === prev) { e.preventDefault(); setIndex(index - 1); }
            }}
            style={{ aspectRatio }}
            className={`relative w-full shrink-0 self-start touch-pan-y overflow-clip rounded-[18px] bg-surface-muted outline-none @min-[521px]:rounded-[22px] @min-[681px]:w-[296px] focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)] ${magnifier ? "[@media(hover:hover)_and_(pointer:fine)]:cursor-none" : ""}`}>
            <motion.span key={color.value} aria-hidden="true"
              initial={reduced ? { opacity: 0 } : { opacity: 0, filter: "blur(8px)" }}
              animate={{ opacity: 1, filter: "blur(0px)" }}
              transition={pickTransition(reduced, { duration: 0.4, ease: motionTokens.ease.standard })}
              className="absolute inset-0 block">
              <motion.span
                animate={{ x: sign * index * stageW + dragX }}
                transition={dragX !== 0 || reduced
                  ? { duration: 0 }
                  : motionTokens.spring.smooth}
                className="flex h-full">
                {color.images.map((im, i) => (
                  <img key={i} src={im.src} srcSet={im.srcSet} alt="" aria-hidden="true"
                    loading={i === index ? "eager" : "lazy"} decoding="async" draggable={false}
                    className="h-full w-full shrink-0 object-cover" />
                ))}
              </motion.span>
            </motion.span>
            {magnifier && lensOn && (
              <motion.span aria-hidden="true" dir="ltr"
                style={{ x: lensPosX, y: lensPosY, width: LENS, height: LENS }}
                className="pointer-events-none absolute start-0 top-0 z-10 hidden overflow-hidden rounded-full shadow-[0_10px_36px_oklch(0%_0_0/0.28)] ring-2 ring-white [@media(hover:hover)_and_(pointer:fine)]:block">
                <motion.img src={img.src} alt="" draggable={false}
                  style={{
                    width: stageW * zoom, height: (stageW / aspectRatio) * zoom,
                    x: lensImgX, y: lensImgY,
                  }}
                  className="absolute start-0 top-0 max-w-none object-cover" />
              </motion.span>
            )}
            <span aria-hidden="true"
              className="absolute end-3 top-3 z-10 hidden size-9 place-items-center rounded-full bg-surface/85 text-foreground shadow-sm backdrop-blur [@media(hover:none)]:grid">
              <Expand size={16} strokeWidth={1.5} />
            </span>
            <span aria-hidden="true"
              className="absolute bottom-3 start-1/2 z-10 hidden -translate-x-1/2 items-center gap-1.5 rtl:translate-x-1/2 [@media(hover:none)]:flex">
              {color.images.map((_, i) => (
                <span key={i} className={`h-1.5 rounded-full shadow-sm transition-all duration-200 ${i === index ? "w-4 bg-white" : "w-1.5 bg-white/55"}`} />
              ))}
            </span>
          </button>
        </div>
        <div className="flex min-w-0 flex-1 flex-col">
          {header}
          <p className="mt-5 flex items-baseline gap-2 text-[13px] leading-[19px]">
            <span className="text-secondary">{labels.color}</span>
            <RollingText value={color.label} className="font-medium" />
          </p>
          <div className="mt-[9px]">
            <Swatches colors={colors} value={color.value} labels={labels} uid={uid} onSelect={setColor} />
          </div>
          {sizes && sizes.length > 0 && (
            <>
              <p className="mt-5 flex items-baseline gap-2 text-[13px] leading-[19px]">
                <span className="text-secondary">{labels.size}</span>
                <RollingText value={sizes.find((s) => s.value === size)?.label ?? labels.selectSize}
                  className="font-medium" />
              </p>
              <div className="mt-[10px]">
                <Sizes sizes={sizes} color={color.value} value={size} labels={labels}
                  uid={uid} onSelect={setSize} />
              </div>
            </>
          )}
          {footer && <div className="mt-5">{footer}</div>}
        </div>
      </div>
      {viewer && (
        <Viewer images={color.images} index={index} zoom={zoom} aspectRatio={aspectRatio}
          label={label} labels={labels} from={viewer}
          onIndex={setIndex}
          onClose={() => { setViewer(null); stageRef.current?.focus(); }} />
      )}
    </div>
  );
}
