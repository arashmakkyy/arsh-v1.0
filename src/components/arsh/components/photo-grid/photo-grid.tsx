import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Heart } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { accentInk, DEFAULT_LABELS, RollingNumber, ZoomIcon, type GridPhoto, type PhotoGridLabels } from "./parts";
import { PhotoViewer, type ViewerOrigin } from "./viewer";
import { useGridGestures } from "./use-grid";

export type { GridPhoto, PhotoGridLabels };

export interface PhotoGridProps {
  photos: GridPhoto[]; title: string;
  zoomLevels?: number[];
  defaultColumns?: number;
  onColumnsChange?: (columns: number) => void;
  defaultFavorites?: string[];
  onFavoriteChange?: (id: string, favorite: boolean) => void;
  onViewerChange?: (id: string | null) => void;
  labels?: Partial<PhotoGridLabels>; className?: string;
}

export function PhotoGrid({
  photos,
  title,
  zoomLevels = [5, 3, 2],
  defaultColumns = 3,
  onColumnsChange,
  defaultFavorites,
  onFavoriteChange,
  onViewerChange,
  labels: labelOverrides,
  className = "",
}: PhotoGridProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const reduced = useReducedMotion();
  const levels = useMemo(() => [...new Set(zoomLevels)].sort((a, b) => b - a), [zoomLevels]);
  const [columns, setColumns] = useState(() =>
    levels.includes(defaultColumns) ? defaultColumns : (levels[Math.floor(levels.length / 2)] ?? 3));
  const [favorites, setFavorites] = useState<ReadonlySet<string>>(() => new Set(defaultFavorites ?? []));
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const [origin, setOrigin] = useState<ViewerOrigin | null>(null);
  const [size, setSize] = useState({ width: 680, height: 380 });
  const [pinch, setPinch] = useState(1);
  const rootRef = useRef<HTMLDivElement>(null);
  const cellRefs = useRef(new Map<string, HTMLButtonElement>());
  const [rtl, setRtl] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setSize({ width: entry.contentRect.width, height: entry.contentRect.height });
    });
    observer.observe(root);
    setRtl(getComputedStyle(root).direction === "rtl");
    return () => observer.disconnect();
  }, []);

  const setZoom = useCallback((next: number) => {
    setColumns((prev) => {
      if (prev === next) return prev;
      onColumnsChange?.(next);
      return next;
    });
  }, [onColumnsChange]);

  const stepZoom = useCallback((direction: 1 | -1) => {
    const at = levels.indexOf(columns);
    const next = levels[Math.min(levels.length - 1, Math.max(0, at + direction))];
    if (next !== undefined) setZoom(next);
  }, [columns, levels, setZoom]);

  const toggleFavorite = useCallback((id: string) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      const favorite = !next.has(id);
      if (favorite) next.add(id); else next.delete(id);
      onFavoriteChange?.(id, favorite);
      return next;
    });
  }, [onFavoriteChange]);

  const openViewer = (index: number, cell: HTMLButtonElement | null) => {
    const root = rootRef.current;
    if (root && cell) {
      const rootRect = root.getBoundingClientRect();
      const rect = cell.getBoundingClientRect();
      setOrigin({ x: rect.left - rootRect.left, y: rect.top - rootRect.top, width: rect.width, height: rect.height });
    } else setOrigin(null);
    setViewerIndex(index);
    const photo = photos[index];
    if (photo) onViewerChange?.(photo.id);
  };

  const closeViewer = () => {
    const photo = viewerIndex !== null ? photos[viewerIndex] : undefined;
    setViewerIndex(null);
    onViewerChange?.(null);
    if (photo) cellRefs.current.get(photo.id)?.focus();
  };

  const focusCell = (index: number) => {
    const photo = photos[Math.min(photos.length - 1, Math.max(0, index))];
    if (photo) cellRefs.current.get(photo.id)?.focus();
  };

  const { onGridKeyDown, pointerHandlers } = useGridGestures({
    columns, rtl, photoCount: photos.length, focusCell, stepZoom, setPinch,
  });

  return (
    <div className={`@container h-full w-full ${className}`}>
      <div
        ref={rootRef}
        className="relative h-full min-h-[320px] w-full overflow-hidden rounded-[20px] border border-border bg-surface text-foreground @max-[479px]:rounded-none @max-[479px]:border-0 @max-[479px]:bg-transparent"
      >
        {/* Scroller */}
        <div
          className="absolute inset-0 overflow-x-hidden overflow-y-auto pt-[60px] @max-[479px]:pt-[68px]"
          {...pointerHandlers}
          onWheel={(event) => {
            if (!event.ctrlKey) return;
            event.preventDefault();
            stepZoom(event.deltaY < 0 ? 1 : -1);
          }}
        >
          <ul
            aria-label={title}
            className="grid gap-[3px] px-[3px] pb-[3px]"
            style={{
              gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
              transform: pinch === 1 ? undefined : `scale(${pinch})`,
              transformOrigin: "50% 30%",
            }}
            onKeyDown={onGridKeyDown}
          >
            {photos.map((photo, index) => {
              const favorite = favorites.has(photo.id);
              return (
                <motion.li
                  key={photo.id}
                  layout={!reduced}
                  transition={pickTransition(reduced, motionTokens.spring.smooth)}
                  className="min-w-0"
                >
                  <button
                    type="button"
                    data-index={index}
                    ref={(node) => {
                      if (node) cellRefs.current.set(photo.id, node);
                      else cellRefs.current.delete(photo.id);
                    }}
                    aria-label={favorite ? `${photo.alt}, ${labels.favorite}` : photo.alt}
                    onClick={(event) => openViewer(index, event.currentTarget)}
                    className="relative block aspect-square w-full overflow-hidden rounded-[10px] bg-surface-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--focus-outline)]"
                  >
                    <img
                      src={photo.src}
                      srcSet={photo.srcSet}
                      alt=""
                      width={photo.width}
                      height={photo.height}
                      loading="lazy"
                      draggable={false}
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                    {favorite ? (
                      <motion.span
                        initial={reduced ? false : { scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={pickTransition(reduced, motionTokens.spring.snappy)}
                        className="absolute bottom-1.5 start-1.5 text-white drop-shadow-[0_1px_2px_oklch(0%_0_0/0.45)]"
                      >
                        <Heart size={14} strokeWidth={1.5} fill="currentColor" />
                      </motion.span>
                    ) : null}
                  </button>
                </motion.li>
              );
            })}
          </ul>
        </div>

        {/* Header */}
        <header
          className="absolute inset-x-0 top-0 z-20 flex h-[60px] items-center justify-between gap-3 ps-[18px] pe-[10px] backdrop-blur-[22px] backdrop-saturate-[1.8] @max-[479px]:h-[68px] @max-[479px]:ps-[14px]"
          style={{ background: "color-mix(in oklab, var(--surface) 74%, transparent)" }}
        >
          <div className="min-w-0">
            <p className="truncate text-sm leading-[17.5px] font-medium"><bdi>{title}</bdi></p>
            <p className="mt-0.5 flex items-center gap-2 text-xs leading-[17.4px] text-secondary">
              <span className="inline-flex items-center gap-1" dir="ltr">
                <RollingNumber value={photos.length} />
                <span>{labels.photos}</span>
              </span>
              <span className="inline-flex items-center gap-[3px]">
                <Heart size={12} strokeWidth={1.5} fill="currentColor" aria-hidden="true" />
                <RollingNumber value={favorites.size} />
              </span>
            </p>
          </div>
          <div className="flex shrink-0 gap-0.5 rounded-[14px] border border-border bg-surface-muted p-[3px]" role="group" aria-label={labels.strip}>
            {levels.map((level) => {
              const active = level === columns;
              return (
                <button
                  key={level}
                  type="button"
                  aria-label={labels.perRow.replace("{count}", String(level))}
                  aria-pressed={active}
                  onClick={() => setZoom(level)}
                  className={`relative grid h-[30px] w-[38px] place-items-center rounded-[11px] transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--focus-outline)] @max-[479px]:size-11 ${active ? "text-foreground" : "text-muted hover:text-secondary"}`}
                  style={active ? { color: accentInk } : undefined}
                >
                  {active ? (
                    <motion.span
                      layoutId="photo-grid-zoom-pill"
                      transition={pickTransition(reduced, motionTokens.spring.snappy)}
                      className="absolute inset-0 rounded-[11px] bg-surface shadow-[0_1px_3px_oklch(0%_0_0/0.12)]"
                    />
                  ) : null}
                  <ZoomIcon count={level} />
                </button>
              );
            })}
          </div>
        </header>

        <AnimatePresence>
          {viewerIndex !== null ? (
            <PhotoViewer
              photos={photos}
              index={viewerIndex}
              favorites={favorites}
              labels={labels}
              size={size}
              origin={origin}
              rtl={rtl}
              onClose={closeViewer}
              onIndex={setViewerIndex}
              onToggleFavorite={toggleFavorite}
            />
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}
