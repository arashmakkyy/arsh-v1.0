"use client";

import { Children, isValidElement, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent, ReactNode } from "react";
import { AnimatePresence, animate, motion, motionValue, useMotionValue, useReducedMotion } from "motion/react";
import type { AnimationPlaybackControls } from "motion/react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { motionTokens } from "./motion";
import styles from "./carousel.classes";
import { cn } from "./cn";
import { CarouselView } from "./carousel-view";
import { Dot, FLICK, SLOP, Slide, clamp, defaultSlideLabel, iconEnter, iconIn, iconOut, iconRest, project, rubber, subscribeNothing, unrubber, velocityOf } from "./carousel-helpers";
import type { Drag } from "./carousel-helpers";
import { useCarousel1 } from "./carousel-hook";

/**
 * A row of slides people browse by dragging, flicking, a trackpad swipe, the arrow keys, or the controls below it. Use it for a short,
 * ordered set of peers such as products or case studies, where the neighbours stay in view as a hint that there is more.
 * The active slide sits in the center, its neighbours shrink and dim with distance, and the page indicator stretches into a pill that
 * travels with the slides frame by frame.
 */
export interface CarouselProps {
  /** Names the carousel for assistive technology, for example "From the Harbour suites". */
  label: string;
  /** One child per slide. */
  children: ReactNode;
  /** Controlled active slide. Pair with `onIndexChange`. */
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  /** Width of one slide as a CSS length. Use `cqw` for a share of the carousel width. */
  slideSize?: string;
  /** Names each slide and its indicator. Defaults to "2 of 5". */
  slideLabel?: (index: number, count: number) => string;
  /** Milliseconds per slide. Adds a play control that rotates through the slides; rotation pauses on hover, keyboard focus, and drag, and is unavailable with reduced motion. */
  interval?: number;
  /** Starts rotating on mount. Off by default, so motion begins with the viewer. */
  autoplay?: boolean;
  className?: string;
}

export function Carousel({ label, children, index: controlledIndex, defaultIndex = 0, onIndexChange, slideSize = "min(80cqw, 340px)", slideLabel = defaultSlideLabel, interval, autoplay = false, className }: CarouselProps) {
  const slides = Children.toArray(children);
  const count = slides.length;
  const last = Math.max(0, count - 1);
  const id = useId();
  const reduced = useReducedMotion() ?? false;
  const hydrated = useSyncExternalStore(subscribeNothing, () => true, () => false);
  const [ownIndex, setOwnIndex] = useState(() => clamp(defaultIndex, 0, last));
  const index = clamp(controlledIndex ?? ownIndex, 0, last);
  const [startIndex] = useState(index);
  const [playing, setPlaying] = useState(autoplay);
  const [hovered, setHovered] = useState(false);
  const [focusPaused, setFocusPaused] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [inView, setInView] = useState(true);
  const [pageVisible, setPageVisible] = useState(true);
  const [announcement, setAnnouncement] = useState("");
  const x = useMotionValue(0);
  const progress = useMotionValue(index);
  // One drain per indicator, so a pill that just ran out keeps its state while it shrinks away.
  const drains = useMemo(() => Array.from({ length: count }, () => motionValue(0)), [count]);
  const rootRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const playRef = useRef<HTMLButtonElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const metrics = useRef({ step: 0, width: 0 });
  const target = useRef(index);
  const travel = useRef<AnimationPlaybackControls | null>(null);
  const drag = useRef<Drag | null>(null);
  const wheel = useRef({ active: false, raw: 0, timer: 0 });
  const swallowClick = useRef(false);
  const canRotate = Boolean(interval) && count > 1 && !(hydrated && reduced);
  const running = canRotate && playing && !hovered && !focusPaused && !dragging && inView && pageVisible;

  const bounds = () => ({ min: -last * metrics.current.step, max: 0 });
  const band = (raw: number) => {
    const { min, max } = bounds(), size = metrics.current.width || 1;
    return raw > max ? max + rubber(raw - max, size) : raw < min ? min - rubber(min - raw, size) : raw;
  };
  const unband = (shown: number) => {
    const { min, max } = bounds(), size = metrics.current.width || 1;
    return shown > max ? max + unrubber(shown - max, size) : shown < min ? min - unrubber(min - shown, size) : shown;
  };

  /** Springs the track to a slide from wherever it is, carrying any velocity it already has. */
  function glide(to: number, velocity = 0) {
    const { step } = metrics.current;
    travel.current?.stop();
    travel.current = null;
    if (!step) return;
    if (reduced) { x.jump(-to * step); return; }
    travel.current = animate(x, -to * step, { ...motionTokens.spring.smooth, velocity });
  }

  function select(to: number, { velocity = 0, announce = true }: { velocity?: number; announce?: boolean } = {}) {
    const next = clamp(to, 0, last);
    target.current = next;
    glide(next, velocity);
    if (next === index) return;
    if (controlledIndex === undefined) setOwnIndex(next);
    onIndexChange?.(next);
    if (announce) setAnnouncement(slideLabel(next, count));
  }

  useCarousel1({ band, count, drag, drains, glide, index, interval, last, metrics, progress, rootRef, running, select, setInView, setPageVisible, target, trackRef, travel, unband, viewportRef, wheel, x });

  function slideAt(clientX: number) {
    const nodes = Array.from(trackRef.current?.children ?? []);
    const hit = nodes.findIndex(node => { const rect = node.getBoundingClientRect(); return clientX >= rect.left && clientX <= rect.right; });
    return hit < 0 ? null : hit;
  }

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (count < 2 || drag.current || !metrics.current.step || (event.pointerType === "mouse" && event.button !== 0)) return;
    swallowClick.current = false;
    // Touching a visibly moving track catches it where it is, the way a hand stops a spinning wheel. A settling tail is left alone so a tap still selects.
    const caught = travel.current !== null && x.isAnimating() && Math.abs(x.get() + target.current * metrics.current.step) > 12;
    if (caught) { travel.current?.stop(); travel.current = null; }
    drag.current = { pointer: event.pointerId, startX: event.clientX, startY: event.clientY, origin: 0, from: target.current, locked: null, caught, samples: [] };
  }

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const current = drag.current;
    if (!current || current.pointer !== event.pointerId) return;
    if (!current.locked) {
      const dx = event.clientX - current.startX, dy = event.clientY - current.startY;
      if (Math.abs(dx) < SLOP && Math.abs(dy) < SLOP) return;
      if (Math.abs(dy) > Math.abs(dx)) { current.locked = "y"; return; }
      // The slop is consumed rather than applied, so the track starts moving from the finger without a jump.
      current.locked = "x";
      travel.current?.stop();
      travel.current = null;
      current.startX = event.clientX;
      current.origin = unband(x.get());
      event.currentTarget.setPointerCapture(event.pointerId);
      setDragging(true);
    }
    if (current.locked !== "x") return;
    x.set(band(current.origin + event.clientX - current.startX));
    current.samples.push([event.timeStamp, event.clientX]);
    if (current.samples.length > 16) current.samples.shift();
  }

  function finish(event: ReactPointerEvent<HTMLDivElement>, cancelled: boolean) {
    const current = drag.current;
    if (!current || current.pointer !== event.pointerId) return;
    drag.current = null;
    const { step } = metrics.current;
    if (current.locked === "x") {
      swallowClick.current = true;
      setDragging(false);
      const velocity = cancelled ? 0 : velocityOf(current.samples, event.timeStamp);
      // The landing slide comes from where the flick would carry the track, not from where the finger let go.
      let to = Math.round(-(x.get() + project(velocity)) / step);
      if (Math.abs(velocity) > FLICK) { const direction = velocity < 0 ? 1 : -1; if ((to - current.from) * direction < 1) to = current.from + direction; }
      // Inside the bounds the track moves 1:1 with the pointer, so the sampled release speed carries into the spring even when the
      // last move landed a frame early (the value's own velocity reads zero after 30ms). Past an edge, the banded value speed is the true one.
      const { min, max } = bounds(), shown = x.get();
      select(to, { velocity: shown >= min && shown <= max ? velocity : x.getVelocity() });
    } else if (current.caught) {
      swallowClick.current = true;
      select(Math.round(-x.get() / step));
    } else if (!cancelled && current.locked === null) {
      const hit = slideAt(event.clientX);
      if (hit !== null && hit !== target.current) { swallowClick.current = true; select(hit); }
    } else if (cancelled) {
      select(target.current);
    }
  }

  function onKeyDown(event: ReactKeyboardEvent<HTMLElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || count < 2) return;
    const node = event.target as HTMLElement;
    if (node.closest("input, textarea, select, [contenteditable]")) return;
    const from = target.current;
    const to = event.key === "ArrowLeft" ? from - 1 : event.key === "ArrowRight" ? from + 1 : event.key === "Home" ? 0 : event.key === "End" ? last : null;
    if (to === null) return;
    event.preventDefault();
    const next = clamp(to, 0, last);
    select(next);
    if (node.getAttribute("role") === "tab") tabRefs.current[next]?.focus({ preventScroll: true });
    else if (trackRef.current?.contains(node)) viewportRef.current?.focus({ preventScroll: true });
  }

  function toggleRotation() {
    const drain = drains[index];
    if (!playing) { setPlaying(true); return; }
    setPlaying(false);
    // Pausing refills the pill: this slide stays until the viewer moves on.
    if (drain) { if (reduced) drain.jump(0); else animate(drain, 0, { duration: motionTokens.duration.standard, ease: [...motionTokens.ease.standard] }); }
  }

  const rootStyle = { "--carousel-slide": slideSize, "--carousel-start": startIndex } as CSSProperties;

  return <CarouselView {...{ AnimatePresence, ChevronLeft, ChevronRight, Dot, Pause, Play, Slide, announcement, canRotate, className, cn, count, dragging, drains, finish, iconEnter, iconIn, iconOut, iconRest, id, index, isValidElement, label, last, motion, motionTokens, onKeyDown, onPointerDown, onPointerMove, playRef, playing, progress, reduced, rootRef, rootStyle, select, setFocusPaused, setHovered, slideLabel, slides, styles, swallowClick, tabRefs, target, toggleRotation, trackRef, viewportRef, x }} />;
}

export default Carousel;

