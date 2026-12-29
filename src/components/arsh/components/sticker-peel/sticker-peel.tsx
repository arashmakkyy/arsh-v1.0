import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { Sticker } from "./sticker";
import type { SurfaceSize } from "./use-sticker";
import { DEFAULT_LABELS, type StickerPeelProps, type StickerPlacement } from "./types";

export type { StickerPeelItem, StickerPeelLabels, StickerPeelProps, StickerPlacement, StickerShape } from "./types";

/**
 * A surface of stickers. Hovering lifts the nearest corner, pulling folds the
 * sticker back along a real fold with its paper backing showing, pulling far
 * enough peels it off to carry around, and letting go settles it back down.
 * Placements are fractions of the surface, so the arrangement scales with its
 * container and survives resizes.
 */
export function StickerPeel({
  stickers,
  positions,
  onPositionsChange,
  label = "Stickers",
  children,
  className,
  style,
  labels: labelOverrides,
}: StickerPeelProps) {
  const labels = useMemo(() => ({ ...DEFAULT_LABELS, ...labelOverrides }), [labelOverrides]);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const [surface, setSurface] = useState<SurfaceSize>({ w: 0, h: 0, rtl: false });
  const [internal, setInternal] = useState<Record<string, StickerPlacement>>({});
  const [order, setOrder] = useState<string[]>(() => stickers.map((s) => s.id));
  const [announcement, setAnnouncement] = useState("");
  const helpId = useId();

  useEffect(() => {
    const el = surfaceRef.current;
    if (!el) return;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      const rtl = getComputedStyle(el).direction === "rtl";
      setSurface((prev) =>
        prev.w === rect.width && prev.h === rect.height && prev.rtl === rtl
          ? prev
          : { w: rect.width, h: rect.height, rtl },
      );
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const placements = useMemo(() => {
    const merged: Record<string, StickerPlacement> = {};
    for (const sticker of stickers) {
      merged[sticker.id] =
        positions?.[sticker.id] ??
        internal[sticker.id] ?? { x: sticker.x, y: sticker.y, rotate: sticker.rotate ?? 0 };
    }
    return merged;
  }, [stickers, positions, internal]);

  const raise = useCallback((id: string) => {
    setOrder((prev) => (prev[prev.length - 1] === id ? prev : [...prev.filter((x) => x !== id), id]));
  }, []);

  const settle = useCallback(
    (id: string, placement: StickerPlacement) => {
      setInternal((prev) => ({ ...prev, [id]: placement }));
      onPositionsChange?.({ ...placements, [id]: placement });
    },
    [onPositionsChange, placements],
  );

  const announce = useCallback((message: string) => {
    setAnnouncement("");
    window.requestAnimationFrame(() => setAnnouncement(message));
  }, []);

  return (
    <div
      ref={surfaceRef}
      role="group"
      aria-label={label}
      className={className ? `relative ${className}` : "relative"}
      style={style}
    >
      {children}
      <span id={helpId} className="sr-only">
        {labels.help}
      </span>
      <span role="status" className="sr-only">
        {announcement}
      </span>
      {stickers.map((sticker) => (
        <Sticker
          key={sticker.id}
          item={sticker}
          placement={placements[sticker.id] as StickerPlacement}
          surface={surface}
          surfaceRef={surfaceRef}
          helpId={helpId}
          zIndex={order.indexOf(sticker.id) + 1}
          labels={labels}
          onRaise={raise}
          onSettle={settle}
          announce={announce}
        />
      ))}
    </div>
  );
}
