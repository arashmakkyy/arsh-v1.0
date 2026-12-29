import {
  Children,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { useReducedMotion } from "motion/react";
import {
  createTile,
  createWell,
  prunePulses,
  stepField,
  type Pulse,
  type TileState,
} from "./engine";
import type { GravityWellProps } from "./types";
export type { GravityWellProps } from "./types";
/** Tiles bend toward the pointer like spacetime; clicks send a shockwave. */
export function GravityWell({
  children,
  columns,
  minTileSize = 56,
  gap = 8,
  radius = 150,
  strength = 1,
  onPulse,
  label = "Gravity well",
  className,
  style,
}: GravityWellProps) {
  const reducedMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const tileRefs = useRef<(HTMLDivElement | null)[]>([]);
  const wellRef = useRef(createWell());
  const tilesRef = useRef<TileState[]>([]);
  const pulsesRef = useRef<Pulse[]>([]);
  const rafRef = useRef(0);
  const frameTokenRef = useRef(0);
  const lastRef = useRef(0);
  const focusIndexRef = useRef(0);
  const keyboardRef = useRef(false);
  const [width, setWidth] = useState(0);

  const items = useMemo(() => Children.toArray(children), [children]);
  const count = items.length;
  const cols = Math.max(1, columns ?? (width > 0 ? Math.floor((width + gap) / (minTileSize + gap)) : 1));
  const tileSize = width > 0 ? (width - gap * (cols - 1)) / cols : 0;
  const centers = useMemo(
    () =>
      items.map((_, i) => ({
        x: (i % cols) * (tileSize + gap) + tileSize / 2,
        y: Math.floor(i / cols) * (tileSize + gap) + tileSize / 2,
      })),
    [items, cols, tileSize, gap],
  );
  const centersRef = useRef(centers);
  centersRef.current = centers;
  const optionsRef = useRef({ radius, strength });
  optionsRef.current = { radius, strength };

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setWidth(entry.contentRect.width);
    });
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  const paint = useCallback(() => {
    const tiles = tilesRef.current;
    // Field math is logical; translate is physical, so mirror x in RTL.
    const flip = rootRef.current
      && getComputedStyle(rootRef.current).direction === "rtl" ? -1 : 1;
    for (let i = 0; i < tiles.length; i++) {
      const el = tileRefs.current[i];
      const tile = tiles[i];
      if (!el || !tile) continue;
      el.style.transform =
        `translate3d(${(tile.x * flip).toFixed(2)}px, ${tile.y.toFixed(2)}px, 0) scale(${tile.scale.toFixed(4)})`;
      el.style.opacity = tile.opacity.toFixed(3);
      el.style.zIndex = String(tile.z);
      el.style.boxShadow = tile.ring > 0.02
        ? `0 0 0 2px color-mix(in oklab, var(--accent) ${Math.round(tile.ring * 95)}%, transparent)`
        : "";
    }
  }, []);

  const runLoop = useCallback(() => {
    if (frameTokenRef.current) return;
    lastRef.current = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - lastRef.current) / 1000, 1 / 30);
      lastRef.current = now;
      pulsesRef.current = prunePulses(pulsesRef.current, now, Math.hypot(width, width));
      const moving = stepField(wellRef.current, tilesRef.current, centersRef.current,
        pulsesRef.current, now, Math.max(dt, 1 / 240), optionsRef.current);
      paint();
      if (moving) schedule();
    };
    // rAF + timeout fallback (headless pages can starve rAF).
    const schedule = () => {
      const token = ++frameTokenRef.current;
      const fire = (now: number) => {
        if (frameTokenRef.current !== token) return;
        frameTokenRef.current = 0;
        tick(now);
      };
      rafRef.current = requestAnimationFrame(fire);
      window.setTimeout(() => fire(performance.now()), 80);
    };
    schedule();
  }, [paint, width]);

  useEffect(() => () => { frameTokenRef.current = 0; cancelAnimationFrame(rafRef.current); }, []);

  useEffect(() => {
    while (tilesRef.current.length < count) tilesRef.current.push(createTile());
    tilesRef.current.length = count;
    if (!reducedMotion) runLoop();
  }, [count, reducedMotion, runLoop, centers]);

  const setWell = useCallback(
    (x: number, y: number, depth: number) => {
      const well = wellRef.current;
      if (!well.active && depth > 0) {
        well.x = x;
        well.y = y;
      }
      well.targetX = x;
      well.targetY = y;
      well.targetDepth = depth;
      well.active = depth > 0;
      if (!reducedMotion) runLoop();
    },
    [reducedMotion, runLoop],
  );

  const pulse = useCallback(
    (x: number, y: number) => {
      onPulse?.({ x, y });
      if (reducedMotion) return;
      pulsesRef.current.push({ x, y, start: performance.now() });
      runLoop();
    },
    [onPulse, reducedMotion, runLoop],
  );

  const localPoint = (event: PointerEvent) => {
    const rect = rootRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    const rtl = getComputedStyle(rootRef.current as Element).direction === "rtl";
    const rawX = event.clientX - rect.left;
    return { x: rtl ? rect.width - rawX : rawX, y: event.clientY - rect.top };
  };

  const onPointerMove = (event: PointerEvent) => {
    if (event.pointerType === "touch" && event.buttons === 0) return;
    keyboardRef.current = false;
    const point = localPoint(event);
    setWell(point.x, point.y, 1);
  };

  const onPointerLeave = () => {
    if (!keyboardRef.current) setWell(wellRef.current.targetX, wellRef.current.targetY, 0);
  };

  const placeOnTile = useCallback((index: number) => {
    const center = centersRef.current[index];
    if (center) setWell(center.x, center.y, 1);
  }, [setWell]);

  const onKeyDown = (event: KeyboardEvent) => {
    const rtl = getComputedStyle(rootRef.current as Element).direction === "rtl";
    const step = rtl ? -1 : 1;
    let next: number | null = null;
    if (event.key === "ArrowRight") next = focusIndexRef.current + step;
    else if (event.key === "ArrowLeft") next = focusIndexRef.current - step;
    else if (event.key === "ArrowDown") next = focusIndexRef.current + cols;
    else if (event.key === "ArrowUp") next = focusIndexRef.current - cols;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = count - 1;
    else if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      const center = centersRef.current[focusIndexRef.current];
      if (center) pulse(center.x, center.y);
      return;
    } else return;
    event.preventDefault();
    keyboardRef.current = true;
    focusIndexRef.current = Math.min(Math.max(next, 0), count - 1);
    placeOnTile(focusIndexRef.current);
  };

  return (
    <div
      ref={rootRef}
      role="group"
      aria-label={label}
      aria-roledescription="gravity well"
      tabIndex={0}
      className={[
        "relative grid touch-pan-y outline-none select-none",
        "focus-visible:shadow-[var(--focus-ring)]",
        className ?? "",
      ].join(" ")}
      style={{
        ...style,
        gap,
        gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
      }}
      onPointerMove={onPointerMove}
      onPointerDown={onPointerMove}
      onPointerLeave={onPointerLeave}
      onPointerCancel={onPointerLeave}
      onClick={(event) => {
        const point = localPoint(event as unknown as PointerEvent);
        pulse(point.x, point.y);
      }}
      onFocus={() => {
        if (!rootRef.current?.matches(":focus-visible")) return;
        keyboardRef.current = true;
        placeOnTile(focusIndexRef.current);
      }}
      onBlur={() => {
        keyboardRef.current = false;
        setWell(wellRef.current.targetX, wellRef.current.targetY, 0);
      }}
      onKeyDown={onKeyDown}
    >
      {items.map((child, i) => (
        <div
          key={i}
          ref={(el) => {
            tileRefs.current[i] = el;
          }}
          className="relative aspect-square min-w-0 rounded-[12px] will-change-transform [&>*]:h-full [&>*]:w-full"
        >
          {child}
        </div>
      ))}
    </div>
  );
}
