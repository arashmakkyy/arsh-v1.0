import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useMotionValue, useMotionValueEvent, useReducedMotion, useSpring, useTransform } from "motion/react";
import { buildLine, lengthAtPosition, pointAtLength, type LineGeometry } from "./geometry";
import type { TocProgressItem, TocProgressProps } from "./types";

interface Metrics {
  container: HTMLElement | null; // null = page scroll
  tops: number[];
  contentHeight: number;
  viewportHeight: number;
  words: number;
}

function resolveContainer(
  prop: TocProgressProps["scrollContainer"],
  firstHeading: HTMLElement | null,
): HTMLElement | null {
  if (prop) {
    const el = "current" in prop ? prop.current : prop;
    if (el) return el;
  }
  let node = firstHeading?.parentElement ?? null;
  while (node && node !== document.body) {
    const style = getComputedStyle(node);
    if (/(auto|scroll)/.test(style.overflowY) && node.scrollHeight > node.clientHeight + 1) {
      return node;
    }
    node = node.parentElement;
  }
  return null;
}

export function useToc(props: TocProgressProps) {
  const { items, offset = 96, readingTime, onActiveChange, onNavigate } = props;
  const reduced = useReducedMotion();
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const rowRefs = useRef<(HTMLLIElement | null)[]>([]);
  const metricsRef = useRef<Metrics | null>(null);
  const pinnedRef = useRef<{ index: number; target: number; arrived: boolean } | null>(null);
  const startedRef = useRef(false);
  const [geo, setGeo] = useState<LineGeometry | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [time, setTime] = useState<{ finished: boolean; minutes: number } | null>(null);

  const target = useMotionValue(0);
  const spring = useSpring(target, { stiffness: 170, damping: 26, mass: 1 });
  const position = reduced ? target : spring;
  const geoRef = useRef<LineGeometry | null>(null);
  geoRef.current = geo;

  const fillDash = useTransform(position, (p) => {
    const g = geoRef.current;
    return g ? `${lengthAtPosition(g, p).toFixed(2)} 100000` : "0 100000";
  });
  const fillOpacity = useTransform(position, (p) => {
    const g = geoRef.current;
    return g && lengthAtPosition(g, p) > 0.25 ? 1 : 0;
  });
  const markerX = useTransform(position, (p) => {
    const g = geoRef.current;
    return g ? pointAtLength(g, lengthAtPosition(g, p)).x : 0;
  });
  const markerY = useTransform(position, (p) => {
    const g = geoRef.current;
    return g ? pointAtLength(g, lengthAtPosition(g, p)).y : 0;
  });

  const scrollTopOf = (m: Metrics) => (m.container ? m.container.scrollTop : window.scrollY);

  const updateReading = useCallback(
    (jump = false) => {
      const m = metricsRef.current;
      if (!m || m.tops.length === 0) return;
      const scrollTop = scrollTopOf(m);
      const maxScroll = Math.max(0, m.contentHeight - m.viewportHeight);
      // Near the end the reading line eases from the offset to the bottom
      // edge, so short last sections are still reached.
      const tail = Math.max(1, m.viewportHeight - offset);
      const remaining = maxScroll - scrollTop;
      const effective = remaining < tail ? m.viewportHeight - Math.max(0, remaining) : offset;
      const line = scrollTop + effective;

      let pos = 0;
      if (line > (m.tops[0] ?? 0)) {
        let i = 0;
        while (i + 1 < m.tops.length && (m.tops[i + 1] ?? Infinity) <= line) i += 1;
        const start = m.tops[i] ?? 0;
        const end = i + 1 < m.tops.length ? (m.tops[i + 1] ?? m.contentHeight) : m.contentHeight;
        pos = i + Math.min(1, Math.max(0, (line - start) / Math.max(1, end - start)));
      }
      if (jump || reduced) {
        target.jump(pos);
        spring.jump(pos);
      } else {
        target.set(pos);
      }

      const total = readingTime ?? m.words / 230;
      if (total > 0) {
        const first = m.tops[0] ?? 0;
        const fraction = Math.min(1, Math.max(0, (line - first) / Math.max(1, m.contentHeight - first)));
        const minutes = total * (1 - fraction);
        const next = { finished: fraction >= 0.999, minutes: Math.max(1, Math.ceil(minutes)) };
        setTime((prev) =>
          prev && prev.finished === next.finished && prev.minutes === next.minutes ? prev : next,
        );
      }

      const pinned = pinnedRef.current;
      if (pinned) {
        if (Math.abs(scrollTop - pinned.target) < 2) pinned.arrived = true;
        else if (pinned.arrived && Math.abs(scrollTop - pinned.target) > 6) {
          pinnedRef.current = null;
        }
      }
    },
    [offset, readingTime, reduced, spring, target],
  );

  const measure = useCallback(() => {
    const body = bodyRef.current;
    if (!body) return;
    const headings = items.map((item) => document.getElementById(item.id));
    const container = resolveContainer(props.scrollContainer, headings[0] ?? null);
    const scrollTop = container ? container.scrollTop : window.scrollY;
    const containerTop = container ? container.getBoundingClientRect().top : 0;
    const tops = headings.map((h) =>
      h ? h.getBoundingClientRect().top - containerTop + scrollTop : 0,
    );
    const text = container ? container.innerText : document.body.innerText;
    metricsRef.current = {
      container,
      tops,
      contentHeight: container ? container.scrollHeight : document.documentElement.scrollHeight,
      viewportHeight: container ? container.clientHeight : window.innerHeight,
      words: text.trim() ? text.trim().split(/\s+/).length : 0,
    };
    const bodyRect = body.getBoundingClientRect();
    const centers = items.map((_, i) => {
      const row = rowRefs.current[i];
      if (!row) return 0;
      const r = row.getBoundingClientRect();
      return r.top - bodyRect.top + r.height / 2;
    });
    const rtl = getComputedStyle(body).direction === "rtl";
    const next = buildLine(centers, items.map((i) => i.level ?? 1), bodyRect.height, rtl);
    setGeo((prev) => (prev && prev.path === next.path && prev.height === next.height ? prev : next));
    updateReading(!startedRef.current);
    startedRef.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, props.scrollContainer, updateReading]);

  useEffect(() => {
    measure();
    const body = bodyRef.current;
    const observer = new ResizeObserver(() => measure());
    if (body) observer.observe(body);
    const m = metricsRef.current;
    if (m?.container) {
      observer.observe(m.container);
      if (m.container.firstElementChild) observer.observe(m.container.firstElementChild);
    }
    items.forEach((item) => {
      const h = document.getElementById(item.id);
      if (h) observer.observe(h);
    });
    window.addEventListener("resize", measure);
    document.fonts?.ready.then(() => measure()).catch(() => undefined);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [items, measure]);

  useEffect(() => {
    const m = metricsRef.current;
    const scroller: HTMLElement | Window = m?.container ?? window;
    const onScroll = () => updateReading();
    const clearPin = () => {
      pinnedRef.current = null;
    };
    scroller.addEventListener("scroll", onScroll, { passive: true });
    scroller.addEventListener("wheel", clearPin, { passive: true });
    scroller.addEventListener("touchstart", clearPin, { passive: true });
    return () => {
      scroller.removeEventListener("scroll", onScroll);
      scroller.removeEventListener("wheel", clearPin);
      scroller.removeEventListener("touchstart", clearPin);
    };
  }, [geo, updateReading]);

  useMotionValueEvent(position, "change", (p) => {
    const pinned = pinnedRef.current;
    const index = pinned
      ? pinned.index
      : Math.min(items.length - 1, Math.max(0, Math.floor(p + 0.0001)));
    setActiveIndex((prev) => {
      if (prev !== index) {
        const id = items[index]?.id;
        if (id) onActiveChange?.(id);
      }
      return index;
    });
  });

  const navigate = useCallback(
    (item: TocProgressItem, index: number) => {
      onNavigate?.(item.id);
      const m = metricsRef.current;
      const heading = document.getElementById(item.id);
      if (!m || !heading) return;
      const maxScroll = Math.max(0, m.contentHeight - m.viewportHeight);
      const desired = (m.tops[index] ?? 0) - offset;
      const top = Math.min(Math.max(desired, 0), maxScroll);
      // A heading that cannot reach the offset line stays current until the
      // reader scrolls on.
      pinnedRef.current = desired > maxScroll + 1 ? { index, target: top, arrived: false } : null;
      if (pinnedRef.current) setActiveIndex(index);
      const behavior: ScrollBehavior = reduced ? "auto" : "smooth";
      if (m.container) m.container.scrollTo({ top, behavior });
      else window.scrollTo({ top, behavior });
      if (!heading.hasAttribute("tabindex")) heading.setAttribute("tabindex", "-1");
      heading.focus({ preventScroll: true });
    },
    [offset, onNavigate, reduced],
  );

  return useMemo(
    () => ({ bodyRef, rowRefs, geo, fillDash, fillOpacity, markerX, markerY, activeIndex, time, navigate }),
    [geo, fillDash, fillOpacity, markerX, markerY, activeIndex, time, navigate],
  );
}
