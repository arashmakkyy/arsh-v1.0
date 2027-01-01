import { useCallback, useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useReducedMotion } from "motion/react";
import { FlowCard } from "./card";
import { CaptionItem } from "./caption";
import { cardTop, cardWidth, clamp, reflectionHeight, spacingScale, stageHeight } from "./geometry";
import type { CoverFlowItem, CoverFlowProps } from "./types";

export function CoverFlow<T extends CoverFlowItem>({
  items, label, index, defaultIndex = 0, onIndexChange, renderCaption, className,
}: CoverFlowProps<T>) {
  const reduced = useReducedMotion() ?? false;
  const rootRef = useRef<HTMLElement>(null);
  const [rootWidth, setRootWidth] = useState(720);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [front, setFront] = useState(() => clamp(index ?? defaultIndex, 0, items.length - 1));
  const position = useMotionValue(front);
  const frontRef = useRef(front);
  const dragRef = useRef<{ x: number; pos: number; moved: boolean; samples: [number, number][] } | null>(null);
  const wheelRef = useRef<{ timer: number; velocity: number; last: number } | null>(null);
  const settleRef = useRef<ReturnType<typeof animate> | null>(null);

  const width = cardWidth(rootWidth);
  const spacing = Math.max(width * 0.8 * spacingScale(rootWidth), 1);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const read = () => {
      setRootWidth(root.clientWidth);
      setDirection(getComputedStyle(root).direction === "rtl" ? -1 : 1);
    };
    read();
    const observer = new ResizeObserver(read);
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  const report = useCallback((next: number) => {
    if (next !== frontRef.current) {
      frontRef.current = next;
      setFront(next);
      onIndexChange?.(next);
    }
  }, [onIndexChange]);

  const settle = useCallback((target: number, velocity = 0) => {
    const clamped = clamp(Math.round(target), 0, items.length - 1);
    report(clamped);
    settleRef.current?.stop();
    if (reduced) {
      position.set(clamped);
      return;
    }
    settleRef.current = animate(position, clamped, {
      type: "spring",
      stiffness: 190 + Math.min(Math.abs(velocity) * 26, 130),
      damping: 27,
      mass: 1,
      velocity,
      restDelta: 0.001,
    });
  }, [items.length, position, reduced, report]);

  useEffect(() => {
    if (index !== undefined && index !== frontRef.current) settle(index);
  }, [index, settle]);

  const rubber = useCallback((pos: number) => {
    const max = items.length - 1;
    if (pos < 0) return pos * 0.35;
    if (pos > max) return max + (pos - max) * 0.35;
    return pos;
  }, [items.length]);

  const onPointerDown = (event: React.PointerEvent) => {
    if (event.button !== 0 && event.pointerType === "mouse") return;
    settleRef.current?.stop();
    dragRef.current = {
      x: event.clientX, pos: position.get(), moved: false,
      samples: [[performance.now(), position.get()]],
    };
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: React.PointerEvent) => {
    const drag = dragRef.current;
    if (!drag) return;
    const dx = (event.clientX - drag.x) * direction;
    if (Math.abs(dx) > 5) drag.moved = true;
    if (!drag.moved) return;
    if (reduced) return;
    const pos = rubber(drag.pos - dx / spacing);
    position.set(pos);
    report(clamp(Math.round(pos), 0, items.length - 1));
    drag.samples.push([performance.now(), pos]);
    drag.samples = drag.samples.filter(([t]) => performance.now() - t < 120);
  };

  const onPointerUp = (event: React.PointerEvent) => {
    const drag = dragRef.current;
    dragRef.current = null;
    if (!drag || !drag.moved) return;
    const dx = (event.clientX - drag.x) * direction;
    if (reduced) {
      if (Math.abs(dx) > 40) settle(frontRef.current + (dx < 0 ? 1 : -1));
      else position.set(frontRef.current);
      return;
    }
    const samples = drag.samples;
    const first = samples[0];
    const last = samples[samples.length - 1];
    let velocity = 0;
    if (first && last && last[0] > first[0]) {
      velocity = ((last[1] - first[1]) / (last[0] - first[0])) * 1000;
    }
    let target = Math.round(position.get() + velocity * 0.16);
    if (Math.abs(velocity) > 0.6 && target === Math.round(drag.pos)) {
      target += velocity > 0 ? 1 : -1;
    }
    settle(target, velocity);
  };

  const onWheel = (event: React.WheelEvent) => {
    if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
    settleRef.current?.stop();
    if (reduced) {
      if (!wheelRef.current) {
        settle(frontRef.current + (event.deltaX * direction > 0 ? 1 : -1));
        wheelRef.current = { timer: 0, velocity: 0, last: 0 };
        window.setTimeout(() => { wheelRef.current = null; }, 450);
      }
      return;
    }
    const delta = (event.deltaX * direction) / spacing;
    const pos = rubber(position.get() + delta);
    position.set(pos);
    report(clamp(Math.round(pos), 0, items.length - 1));
    const now = performance.now();
    const wheel = wheelRef.current ?? { timer: 0, velocity: 0, last: now };
    const dt = Math.max(now - wheel.last, 1);
    wheel.velocity = wheel.velocity * 0.6 + (delta / dt) * 1000 * 0.4;
    wheel.last = now;
    window.clearTimeout(wheel.timer);
    wheel.timer = window.setTimeout(() => {
      const velocity = wheelRef.current?.velocity ?? 0;
      wheelRef.current = null;
      settle(Math.round(position.get() + velocity * 0.14), velocity);
    }, 150);
    wheelRef.current = wheel;
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    const step = direction;
    if (event.key === "ArrowRight") settle(frontRef.current + step);
    else if (event.key === "ArrowLeft") settle(frontRef.current - step);
    else if (event.key === "Home") settle(0);
    else if (event.key === "End") settle(items.length - 1);
    else return;
    event.preventDefault();
  };

  const pick = (picked: number) => {
    if (!dragRef.current?.moved && picked !== frontRef.current) settle(picked);
  };
  const frontItem = items[front];
  return (
    <section
      ref={rootRef}
      aria-roledescription="carousel"
      aria-label={label}
      className={className}
      style={{ containerType: "inline-size" }}
    >
      <div
        role="presentation"
        tabIndex={0}
        aria-label={label}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onWheel={onWheel}
        onKeyDown={onKeyDown}
        className="relative touch-pan-y overflow-visible outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-accent"
        style={{ height: stageHeight(rootWidth, width), perspective: width * 3.4 }}
      >
        {items.map((item, i) => (
          <FlowCard
            key={item.id}
            item={item}
            index={i}
            total={items.length}
            position={position}
            width={width}
            top={cardTop(rootWidth)}
            reflection={reflectionHeight(rootWidth, width)}
            direction={direction}
            rootWidth={rootWidth}
            reduced={reduced}
            front={i === front}
            onPick={pick}
          />
        ))}
      </div>
      <div className="mt-4">
        <div className="relative h-12">
          {items.map((item, i) => (
            <CaptionItem
              key={item.id}
              item={item}
              index={i}
              position={position}
              direction={direction}
              renderCaption={renderCaption}
            />
          ))}
        </div>
        <div
          role="group"
          aria-label={`${label} position`}
          className="relative mx-auto mt-3 flex h-6 w-fit"
        >
          {items.map((item, i) => (
            <button
              key={item.id}
              type="button"
              tabIndex={-1}
              aria-label={`Show ${item.title}`}
              aria-current={i === front || undefined}
              onClick={() => settle(i)}
              className="flex h-6 w-4 items-center justify-center"
            >
              <span className="block h-[5px] w-[5px] rounded-full bg-border-strong" />
            </button>
          ))}
          <motion.span
            aria-hidden
            className="pointer-events-none absolute top-1/2 h-[5px] w-4 -translate-y-1/2 rounded-full bg-accent"
            animate={{ insetInlineStart: front * 16 }}
            transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 34 }}
          />
        </div>
      </div>
      <p aria-live="polite" className="sr-only">
        {frontItem ? `${frontItem.title}, ${front + 1} of ${items.length}` : ""}
      </p>
    </section>
  );
}
