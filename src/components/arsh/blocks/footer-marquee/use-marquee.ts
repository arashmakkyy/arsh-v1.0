import {
  useCallback,
  useEffect,
  useRef,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react";

interface MarqueeOptions {
  speed: number;
  paused: boolean;
  enabled: boolean;
  scrollContainer?: RefObject<HTMLElement | null>;
}

const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));

/**
 * One rAF loop drives the track. Resting speed flips with the last scroll
 * direction, scroll velocity is spring-smoothed into extra speed and a skew
 * lean, hover slows to a crawl, and a drag scrubs 1:1 then flings with the
 * measured release velocity. Transforms are written straight to the DOM.
 */
export function useMarquee({ speed, paused, enabled, scrollContainer }: MarqueeOptions) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const state = useRef({
    offset: 0,
    velocity: -speed,
    direction: 1,
    boost: 0,
    boostSmooth: 0,
    skew: 0,
    hover: false,
    dragging: false,
    dragStartX: 0,
    dragStartOffset: 0,
    samples: [] as Array<{ x: number; t: number }>,
    copyWidth: 0,
  });
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const speedRef = useRef(speed);
  speedRef.current = speed;

  const apply = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const s = state.current;
    if (s.copyWidth > 0) {
      s.offset = ((s.offset % s.copyWidth) + s.copyWidth) % s.copyWidth;
      if (s.offset > 0) s.offset -= s.copyWidth;
    }
    track.style.transform = `translateX(${s.offset.toFixed(2)}px) skewX(${s.skew.toFixed(3)}deg)`;
    const rotate = `rotate(${(s.offset * 0.25).toFixed(2)}deg)`;
    track
      .querySelectorAll<SVGElement>("[data-marquee-star]")
      .forEach((star) => {
        star.style.transform = rotate;
      });
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const s = state.current;
    const track = trackRef.current;
    if (!track) return;
    const measure = () => {
      const copy = track.firstElementChild as HTMLElement | null;
      if (copy) s.copyWidth = copy.offsetWidth;
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    if (track.firstElementChild) ro.observe(track.firstElementChild);

    const scroller: HTMLElement | Window =
      scrollContainer?.current ?? window;
    const readScroll = () =>
      scroller === window
        ? window.scrollY
        : (scroller as HTMLElement).scrollTop;
    let lastScroll = readScroll();
    const onScroll = () => {
      const y = readScroll();
      const delta = y - lastScroll;
      lastScroll = y;
      if (delta === 0) return;
      s.direction = delta > 0 ? 1 : -1;
      s.boost = clamp(s.boost + delta * 2.4, -1600, 1600);
    };
    scroller.addEventListener("scroll", onScroll, { passive: true });

    let raf = 0;
    let last = performance.now();
    const frame = (now: number) => {
      const dt = clamp((now - last) / 1000, 0, 0.05);
      last = now;
      s.boost *= Math.exp(-dt * 2.4);
      s.boostSmooth += (s.boost - s.boostSmooth) * (1 - Math.exp(-dt * 9));
      const base = pausedRef.current
        ? 0
        : (s.hover ? Math.min(8, speedRef.current) : speedRef.current) *
          s.direction;
      const target = pausedRef.current
        ? 0
        : -(base + s.boostSmooth * s.direction);
      if (!s.dragging) {
        const rate =
          Math.abs(s.velocity) > Math.abs(target) + 40 ? 1.5 : 5;
        s.velocity += (target - s.velocity) * (1 - Math.exp(-dt * rate));
        s.offset += s.velocity * dt;
      }
      const skewTarget = s.dragging
        ? clamp(s.velocity * 0.0035, -7, 7)
        : clamp(s.velocity * 0.0035, -7, 7);
      s.skew += (skewTarget - s.skew) * (1 - Math.exp(-dt * 10));
      apply();
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      scroller.removeEventListener("scroll", onScroll);
    };
  }, [enabled, scrollContainer, apply]);

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const s = state.current;
    s.dragging = true;
    s.dragStartX = e.clientX;
    s.dragStartOffset = s.offset;
    s.samples = [{ x: e.clientX, t: performance.now() }];
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const s = state.current;
    if (!s.dragging) return;
    s.offset = s.dragStartOffset + (e.clientX - s.dragStartX);
    const now = performance.now();
    s.samples.push({ x: e.clientX, t: now });
    s.samples = s.samples.filter((p) => now - p.t < 120);
    const first = s.samples[0];
    if (first && now > first.t) {
      s.velocity = clamp(
        ((e.clientX - first.x) / (now - first.t)) * 1000,
        -2400,
        2400,
      );
    }
    apply();
  };
  const endDrag = () => {
    const s = state.current;
    const lastSample = s.samples[s.samples.length - 1];
    if (!lastSample || performance.now() - lastSample.t > 80) s.velocity = 0;
    s.dragging = false;
  };

  return {
    viewportRef,
    trackRef,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: endDrag,
      onPointerCancel: endDrag,
      onPointerEnter: (e: ReactPointerEvent<HTMLDivElement>) => {
        if (e.pointerType === "mouse") state.current.hover = true;
      },
      onPointerLeave: () => {
        state.current.hover = false;
      },
    },
  };
}
