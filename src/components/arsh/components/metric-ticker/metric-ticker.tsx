import { AnimatePresence, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { motionTokens } from "../../lib/motion-tokens";
import { TrendPanel } from "./panel";
import { MetricGroup } from "./parts";
import { DEFAULT_LABELS } from "./types";
import type { MetricTickerProps } from "./types";
import { useMarquee } from "./use-marquee";
import { useMetricState } from "./use-metric-state";

const ROOT_VARS = [
  "[--mt-accent:var(--accent)]",
  "dark:[--mt-accent:oklch(from_var(--accent)_calc(max(l,min(l+0.17,0.72)))_calc(c*0.95)_h)]",
  "[--mt-good:oklch(from_var(--tone-green)_calc(l*1.04)_calc(c*1.375)_calc(h-12))]",
  "dark:[--mt-good:oklch(from_var(--tone-green)_calc(l*0.99)_calc(c*1.25)_calc(h-12))]",
  "[--mt-bad:oklch(from_var(--tone-rose)_calc(l*1.02)_calc(c*1.17)_calc(h+15))]",
  "dark:[--mt-bad:oklch(from_var(--tone-rose)_calc(l*1.01)_calc(c*1.16)_calc(h+13))]",
].join(" ");

export function MetricTicker({
  metrics,
  overflow = "marquee",
  speed = 32,
  flashDuration = 1600,
  historyLength = 24,
  locale = "en-US",
  label = "Live metrics",
  labels: labelOverrides,
  className,
  style,
}: MetricTickerProps) {
  const labels = useMemo(() => ({ ...DEFAULT_LABELS, ...labelOverrides }), [labelOverrides]);
  const reduced = useReducedMotion() ?? false;
  const panelId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLUListElement>(null);
  const buttonRefs = useRef(new Map<string, HTMLButtonElement>());
  const hoverTimer = useRef<number | undefined>(undefined);

  const [rtl, setRtl] = useState(false);
  const [focusIndex, setFocusIndex] = useState(0);
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [focusId, setFocusId] = useState<string | null>(null);
  const [pinnedId, setPinnedId] = useState<string | null>(null);
  const [stripHovered, setStripHovered] = useState(false);
  const openId = pinnedId ?? hoverId ?? focusId;
  const openMetric = metrics.find((metric) => metric.id === openId);
  const { deltas, directions, histories } = useMetricState(
    metrics, locale, labels, flashDuration, historyLength,
  );

  const { mode, seekToElement, onPointerDown, consumeSuppressClick } = useMarquee({
    enabled: overflow === "marquee" && !reduced,
    speed,
    paused: stripHovered || focusId !== null || openId !== null,
    rtl,
    viewportRef,
    trackRef,
    measureRef,
  });

  // Direction follows the nearest dir ancestor.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const update = () => setRtl(getComputedStyle(root).direction === "rtl");
    update();
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["dir"] });
    return () => observer.disconnect();
  }, []);

  // Panel follows its metric every frame while open.
  const panelX = useMotionValue(0);
  const panelSpringX = useSpring(panelX, motionTokens.spring.gentle);
  const [panelOrigin, setPanelOrigin] = useState(124);
  const wasOpen = useRef(false);
  useEffect(() => {
    if (!openId) {
      wasOpen.current = false;
      return;
    }
    let frame = 0;
    const follow = () => {
      frame = requestAnimationFrame(follow);
      const root = rootRef.current;
      const button = buttonRefs.current.get(openId);
      if (!root || !button) return;
      const rootRect = root.getBoundingClientRect();
      const rect = button.getBoundingClientRect();
      const width = Math.min(248, rootRect.width);
      const center = rect.x + rect.width / 2 - rootRect.x;
      const x = Math.min(Math.max(center - width / 2, 0), Math.max(rootRect.width - width, 0));
      if (!wasOpen.current) {
        wasOpen.current = true;
        panelX.jump(x);
        panelSpringX.jump(x);
      } else {
        panelX.set(x);
      }
      setPanelOrigin(Math.min(Math.max(center - x, 0), width));
    };
    follow();
    return () => cancelAnimationFrame(frame);
  }, [openId, panelX, panelSpringX]);

  // A press outside closes a pinned panel.
  useEffect(() => {
    if (!pinnedId) return;
    const onDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setPinnedId(null);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [pinnedId]);

  const focusMetric = useCallback(
    (index: number) => {
      const metric = metrics[index];
      if (!metric) return;
      setFocusIndex(index);
      const button = buttonRefs.current.get(metric.id);
      button?.focus();
      if (button) seekToElement(button);
    },
    [metrics, seekToElement],
  );

  const onKeyDown = (event: KeyboardEvent) => {
    const count = metrics.length;
    if (count === 0) return;
    const step = rtl ? -1 : 1;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      focusMetric((focusIndex + step + count) % count);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      focusMetric((focusIndex - step + count) % count);
    } else if (event.key === "Home") {
      event.preventDefault();
      focusMetric(0);
    } else if (event.key === "End") {
      event.preventDefault();
      focusMetric(count - 1);
    } else if (event.key === "Escape") {
      setPinnedId(null);
      setHoverId(null);
      setFocusId(null);
    }
  };

  const group = (duplicate: boolean, plain = false) => (
    <MetricGroup
      metrics={metrics}
      locale={locale}
      deltas={deltas}
      directions={directions}
      openId={openId}
      reduced={reduced}
      focusIndex={focusIndex}
      panelId={panelId}
      mode={mode}
      duplicate={duplicate}
      plain={plain}
      measureRef={plain ? measureRef : undefined}
      registerButton={(id, element) => {
        if (element) buttonRefs.current.set(id, element);
        else buttonRefs.current.delete(id);
      }}
      onHover={(id) => {
        window.clearTimeout(hoverTimer.current);
        if (openId) setHoverId(id);
        else hoverTimer.current = window.setTimeout(() => setHoverId(id), 70);
      }}
      onFocusMetric={(index, id) => {
        setFocusIndex(index);
        setFocusId(id);
        const button = buttonRefs.current.get(id);
        if (button) seekToElement(button);
      }}
      onClickMetric={(id) => {
        if (consumeSuppressClick()) return;
        setPinnedId((current) => (current === id ? null : id));
      }}
    />
  );

  return (
    <div
      ref={rootRef}
      role="region"
      aria-label={label}
      className={`@container relative ${ROOT_VARS} ${className ?? ""}`}
      style={style}
      onKeyDown={onKeyDown}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setStripHovered(true);
      }}
      onPointerLeave={() => {
        setStripHovered(false);
        window.clearTimeout(hoverTimer.current);
        setHoverId(null);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node)) setFocusId(null);
      }}
    >
      <div
        ref={viewportRef}
        onPointerDown={onPointerDown}
        className={`relative rounded-[14px] border border-border bg-background ${
          mode === "scroll" ? "snap-x snap-mandatory overflow-x-auto" : "touch-pan-y overflow-hidden"
        }`}
      >
        <div className={mode === "marquee" ? "[mask-image:linear-gradient(90deg,transparent,black_32px,black_calc(100%-32px),transparent)]" : undefined}>
          <div ref={trackRef} className={`flex ${mode === "fit" ? "w-full" : "w-max"}`}>
            {group(false)}
            {mode === "marquee" ? group(true) : null}
          </div>
        </div>
        {group(false, true)}
      </div>
      <AnimatePresence>
        {openMetric ? (
          <TrendPanel
            panelId={panelId}
            metric={openMetric}
            history={openMetric.history ?? histories.get(openMetric.id) ?? [openMetric.value]}
            locale={locale}
            labels={labels}
            reduced={reduced}
            x={panelSpringX}
            originX={panelOrigin}
          />
        ) : null}
      </AnimatePresence>
    </div>
  );
}
