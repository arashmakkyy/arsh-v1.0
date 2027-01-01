import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useReducedMotion } from "motion/react";
import { Viewer } from "./viewer";
import {
  DEFAULT_LABELS,
  fill,
  type LightboxGalleryProps,
  type Rect,
} from "./types";

interface OpenState {
  index: number;
  origin: Rect;
  closing: boolean;
}

export function LightboxGallery(props: LightboxGalleryProps) {
  const {
    images,
    minColumnWidth = 150,
    gap = 8,
    label = "Photo gallery",
    className,
  } = props;
  const labels = useMemo(() => ({ ...DEFAULT_LABELS, ...props.labels }), [props.labels]);
  const reduced = useReducedMotion() ?? false;
  const rootRef = useRef<HTMLDivElement>(null);
  const thumbRefs = useRef(new Map<number, HTMLButtonElement>());
  const [width, setWidth] = useState(0);
  const [open, setOpen] = useState<OpenState | null>(null);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(entry!.contentRect.width));
    ro.observe(el);
    setWidth(el.clientWidth);
    return () => ro.disconnect();
  }, []);

  const columns = useMemo(() => {
    const count = Math.max(2, Math.floor((width + gap) / (minColumnWidth + gap)) || 2);
    const colWidth = width > 0 ? (width - gap * (count - 1)) / count : minColumnWidth;
    const cols: number[][] = Array.from({ length: count }, () => []);
    const heights = new Array<number>(count).fill(0);
    images.forEach((image, i) => {
      let shortest = 0;
      for (let c = 1; c < count; c++) if (heights[c]! < heights[shortest]!) shortest = c;
      cols[shortest]!.push(i);
      heights[shortest]! += (colWidth * image.height) / image.width + gap;
    });
    return cols;
  }, [images, width, gap, minColumnWidth]);

  const getThumbRect = useCallback((index: number): Rect | null => {
    const el = thumbRefs.current.get(index);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: r.x, y: r.y, w: r.width, h: r.height };
  }, []);

  const openAt = (index: number) => {
    const origin = getThumbRect(index);
    if (origin) setOpen({ index, origin, closing: false });
  };

  const close = useCallback(() => {
    setOpen((state) => (state ? { ...state, closing: true } : state));
  }, []);

  const finishClose = useCallback(() => {
    setOpen((state) => {
      if (state) thumbRefs.current.get(state.index)?.focus();
      return null;
    });
  }, []);

  return (
    <div ref={rootRef} role="region" aria-label={label} className={className}>
      <div className="flex items-start" style={{ gap }}>
        {columns.map((col, c) => (
          <div key={c} className="flex min-w-0 flex-1 flex-col" style={{ gap }}>
            {col.map((i) => {
              const image = images[i]!;
              return (
                <button
                  key={i}
                  type="button"
                  ref={(el) => {
                    if (el) thumbRefs.current.set(i, el);
                    else thumbRefs.current.delete(i);
                  }}
                  aria-label={fill(labels.openPhoto, {
                    name: image.title ?? image.alt,
                    index: i + 1,
                    total: images.length,
                  })}
                  onClick={() => openAt(i)}
                  className="relative block w-full cursor-zoom-in overflow-hidden rounded-[14px] bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  style={{ aspectRatio: `${image.width} / ${image.height}` }}
                >
                  <img
                    src={image.src}
                    alt=""
                    loading={i < 4 ? "eager" : "lazy"}
                    sizes="(max-width: 640px) 50vw, 25vw"
                    draggable={false}
                    className="absolute inset-0 size-full object-cover"
                  />
                </button>
              );
            })}
          </div>
        ))}
      </div>
      {open
        ? createPortal(
            <Viewer
              images={images}
              index={open.index}
              origin={open.origin}
              closing={open.closing}
              reduced={reduced}
              label={label}
              labels={labels}
              getThumbRect={getThumbRect}
              onIndex={(index) => setOpen((s) => (s ? { ...s, index } : s))}
              onClose={close}
              onClosed={finishClose}
            />,
            document.body,
          )
        : null}
    </div>
  );
}
