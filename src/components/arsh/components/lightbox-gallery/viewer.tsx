import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { Captions, NavButtons, ThumbStrip, TopBar } from "./parts";
import { frameRect, type LightboxImage, type LightboxLabels, type Rect } from "./types";

interface Zoom { scale: number; x: number; y: number }
const NO_ZOOM: Zoom = { scale: 1, x: 0, y: 0 };
type Gesture = { axis: "x" | "y" | "pan" | null; startX: number; startY: number; lastX: number; lastT: number; vel: number; pinch: number; zoom0: Zoom };

export interface ViewerProps {
  images: LightboxImage[];
  index: number;
  origin: Rect;
  closing: boolean;
  reduced: boolean;
  label: string;
  labels: LightboxLabels;
  getThumbRect: (index: number) => Rect | null;
  onIndex: (index: number) => void;
  onClose: () => void;
  onClosed: () => void;
}

export function Viewer(props: ViewerProps) {
  const { images, index, reduced, labels } = props;
  const image = images[index]!;
  const [vw, setVw] = useState(() => window.innerWidth);
  const [vh, setVh] = useState(() => window.innerHeight);
  const [zoom, setZoom] = useState<Zoom>(NO_ZOOM);
  const [drag, setDrag] = useState({ x: 0, y: 0 });
  const [settling, setSettling] = useState(false);
  const [flown, setFlown] = useState(reduced);
  const closeRef = useRef<HTMLButtonElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<Gesture | null>(null);

  useEffect(() => {
    const onResize = () => { setVw(window.innerWidth); setVh(window.innerHeight); };
    window.addEventListener("resize", onResize);
    closeRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("resize", onResize); document.body.style.overflow = prevOverflow; };
  }, []);
  useEffect(() => { setZoom(NO_ZOOM); setDrag({ x: 0, y: 0 }); }, [index]);
  const frame = frameRect(image.width / image.height, vw, vh);
  const rtl = typeof document !== "undefined" && document.documentElement.dir === "rtl";
  const go = useCallback((next: number) => {
    props.onIndex(Math.min(images.length - 1, Math.max(0, next)));
  }, [images.length, props]);
  const clampZoom = useCallback((z: Zoom): Zoom => {
    const scale = Math.min(4, Math.max(1, z.scale));
    const maxX = (frame.w * scale - frame.w) / 2;
    const maxY = (frame.h * scale - frame.h) / 2;
    return { scale, x: Math.min(maxX, Math.max(-maxX, z.x)), y: Math.min(maxY, Math.max(-maxY, z.y)) };
  }, [frame.w, frame.h]);
  const zoomAt = useCallback((scale: number, px: number, py: number) => {
    setZoom((z) => {
      const cx = frame.x + frame.w / 2;
      const cy = frame.y + frame.h / 2;
      const ratio = scale / z.scale;
      return clampZoom({ scale, x: px - cx - (px - cx - z.x) * ratio, y: py - cy - (py - cy - z.y) * ratio });
    });
  }, [clampZoom, frame]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); props.onClose(); }
      else if (e.key === "ArrowRight") go(index + (rtl ? -1 : 1));
      else if (e.key === "ArrowLeft") go(index + (rtl ? 1 : -1));
      else if (e.key === "+" || e.key === "=") zoomAt(Math.min(4, zoom.scale * 1.5), vw / 2, vh / 2);
      else if (e.key === "-") zoomAt(Math.max(1, zoom.scale / 1.5), vw / 2, vh / 2);
      else if (e.key === "0") setZoom(NO_ZOOM);
      else if (e.key === "Tab") {
        const btns = [...(rootRef.current?.querySelectorAll<HTMLButtonElement>("button:not(:disabled)") ?? [])]
          .filter((b) => b.offsetParent !== null);
        if (!btns.length) return;
        const first = btns[0]!;
        const last = btns[btns.length - 1]!;
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, index, props, rtl, vw, vh, zoom.scale, zoomAt]);
  const onPointerDown = (e: React.PointerEvent) => {
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    setSettling(false);
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()] as [{ x: number; y: number }, { x: number; y: number }];
      gesture.current = { axis: "pan", startX: e.clientX, startY: e.clientY, lastX: e.clientX, lastT: performance.now(), vel: 0, pinch: Math.hypot(a.x - b.x, a.y - b.y), zoom0: zoom };
    } else {
      gesture.current = { axis: null, startX: e.clientX, startY: e.clientY, lastX: e.clientX, lastT: performance.now(), vel: 0, pinch: 0, zoom0: zoom };
    }
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const g = gesture.current;
    if (!g || !pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2 && g.pinch > 0) {
      const [a, b] = [...pointers.current.values()] as [{ x: number; y: number }, { x: number; y: number }];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      zoomAt(g.zoom0.scale * (dist / g.pinch), (a.x + b.x) / 2, (a.y + b.y) / 2);
      return;
    }
    const dx = e.clientX - g.startX;
    const dy = e.clientY - g.startY;
    const now = performance.now();
    if (now > g.lastT) g.vel = (e.clientX - g.lastX) / (now - g.lastT);
    g.lastX = e.clientX; g.lastT = now;
    if (zoom.scale > 1) {
      setZoom(clampZoom({ scale: zoom.scale, x: g.zoom0.x + dx, y: g.zoom0.y + dy }));
      return;
    }
    if (!g.axis && Math.hypot(dx, dy) > 8) g.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
    if (g.axis === "x") {
      const edge = (index === 0 && dx > 0) || (index === images.length - 1 && dx < 0);
      setDrag({ x: edge ? dx * 0.35 : dx, y: 0 });
    } else if (g.axis === "y") {
      setDrag({ x: 0, y: dy > 0 ? dy : dy * 0.3 });
    }
  };
  const endPointer = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    const g = gesture.current;
    if (pointers.current.size > 0 || !g) return;
    gesture.current = null;
    setSettling(true);
    if (g.axis === "x") {
      const dir = drag.x < -60 || g.vel < -0.45 ? 1 : drag.x > 60 || g.vel > 0.45 ? -1 : 0;
      if (dir !== 0) go(index + (rtl ? -dir : dir));
    } else if (g.axis === "y" && drag.y > 110) {
      props.onClose();
      return;
    }
    setDrag({ x: 0, y: 0 });
  };
  const veilOpacity = props.closing ? 0 : Math.max(0, 1 - Math.abs(drag.y) / 420);
  const flight = pickTransition(reduced, motionTokens.spring.gentle);
  const thumb = props.closing ? props.getThumbRect(index) : null;

  return (
    <div ref={rootRef} role="dialog" aria-modal="true" aria-label={props.label} className="fixed inset-0 z-50 overflow-hidden text-foreground">
      <motion.div
        className="absolute inset-0 bg-background"
        initial={{ opacity: reduced ? 0 : 0 }}
        animate={{ opacity: veilOpacity }}
        transition={props.closing || reduced ? { duration: 0.28 } : { duration: 0.2 }}
      />
      <div
        className="absolute inset-0 touch-none select-none"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endPointer}
        onPointerCancel={endPointer}
        onDoubleClick={(e) => (zoom.scale > 1 ? setZoom(NO_ZOOM) : zoomAt(2.5, e.clientX, e.clientY))}
        onWheel={(e) => { if (e.ctrlKey || e.metaKey) { e.preventDefault(); zoomAt(zoom.scale * Math.exp(-e.deltaY * 0.002), e.clientX, e.clientY); } }}
      >
        <motion.div
          className="absolute inset-0 flex"
          animate={{ x: (rtl ? index * vw : -index * vw) + drag.x, y: drag.y }}
          transition={settling || flown ? flight : { duration: 0 }}
          style={{ direction: "ltr" }}
        >
          {images.map((img, i) => {
            if (Math.abs(i - index) > 1) return <div key={i} className="relative h-full shrink-0" style={{ width: vw }} aria-hidden="true" />;
            const f = frameRect(img.width / img.height, vw, vh);
            const isCurrent = i === index;
            const start: Rect = isCurrent && !flown
              ? { x: props.origin.x, y: props.origin.y, w: props.origin.w, h: props.origin.h }
              : f;
            const target: Rect = isCurrent && props.closing && thumb ? thumb : f;
            return (
              <div key={i} className="relative h-full shrink-0" style={{ width: vw }} aria-hidden={!isCurrent || undefined} inert={!isCurrent}>
                <motion.div
                  className="absolute rounded-xl bg-surface-muted"
                  style={{ overflow: isCurrent && zoom.scale > 1 ? "visible" : "hidden" }}
                  initial={reduced ? { ...f, opacity: 0 } : { x: start.x, y: start.y, width: start.w, height: start.h }}
                  animate={{ x: target.x, y: target.y, width: target.w, height: target.h, opacity: 1 }}
                  transition={flight}
                  onAnimationComplete={() => {
                    if (isCurrent && props.closing) props.onClosed();
                    else if (isCurrent) setFlown(true);
                  }}
                >
                  <div
                    className="size-full"
                    style={{
                      transform: isCurrent ? `translate(${zoom.x}px, ${zoom.y}px) scale(${zoom.scale})` : undefined,
                      transition: settling ? "transform 0.3s cubic-bezier(0.22,1,0.36,1)" : undefined,
                      cursor: isCurrent && zoom.scale > 1 ? "grab" : "zoom-in",
                    }}
                  >
                    <img
                      src={img.src}
                      alt={isCurrent ? img.alt : ""}
                      loading={isCurrent ? "eager" : "lazy"}
                      draggable={false}
                      className="size-full object-cover"
                    />
                  </div>
                </motion.div>
              </div>
            );
          })}
        </motion.div>
      </div>
      <motion.div
        className="pointer-events-none absolute inset-x-0 top-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: props.closing ? 0 : veilOpacity }}
        transition={{ duration: 0.25 }}
      >
        <div className="pointer-events-auto">
          <TopBar
            index={index}
            total={images.length}
            zoomed={zoom.scale > 1}
            labels={labels}
            reduced={reduced}
            closeRef={closeRef}
            onZoomToggle={() => (zoom.scale > 1 ? setZoom(NO_ZOOM) : zoomAt(2.5, vw / 2, vh / 2))}
            onClose={props.onClose}
          />
        </div>
      </motion.div>
      <NavButtons index={index} total={images.length} labels={labels} onPrev={() => go(index - 1)} onNext={() => go(index + 1)} />
      <motion.div
        className="absolute inset-x-0 bottom-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: props.closing ? 0 : veilOpacity }}
        transition={{ duration: 0.25 }}
      >
        <Captions image={image} reduced={reduced} />
        <ThumbStrip images={images} index={index} labels={labels} onSelect={go} />
      </motion.div>
      <p className="sr-only" role="status">
        {index + 1} {labels.of} {images.length}
      </p>
      <h2 className="sr-only">{props.label}: {image.alt}</h2>
    </div>
  );
}
