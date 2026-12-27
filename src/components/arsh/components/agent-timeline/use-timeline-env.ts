"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import type { RefObject } from "react";

export interface TimelineEnv {
  width: number;
  rtl: boolean;
  reduced: boolean;
}

function prefersReduced(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Tracks the root width, inherited text direction and reduced-motion preference. */
export function useTimelineEnv(rootRef: RefObject<HTMLElement | null>): TimelineEnv {
  const [width, setWidth] = useState(0);
  const [rtl, setRtl] = useState(false);
  const [reduced, setReduced] = useState(prefersReduced);

  useLayoutEffect(() => {
    const node = rootRef.current;
    if (!node) return;

    const read = (measured?: number) => {
      const nextWidth = measured ?? node.getBoundingClientRect().width;
      if (nextWidth > 0) {
        setWidth((previous) => (Math.abs(previous - nextWidth) > 0.25 ? nextWidth : previous));
      }
      const nextRtl = getComputedStyle(node).direction === "rtl";
      setRtl((previous) => (previous === nextRtl ? previous : nextRtl));
    };

    read();

    let observer: ResizeObserver | undefined;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver((entries) => read(entries[0]?.contentRect.width));
      observer.observe(node);
    }

    const mutation = new MutationObserver(() => read());
    const targets = new Set<Element>();
    for (let current: Element | null = node; current; current = current.parentElement) {
      targets.add(current);
    }
    targets.add(document.documentElement);
    for (const target of targets) {
      mutation.observe(target, { attributes: true, attributeFilter: ["dir"] });
    }

    const onResize = () => read();
    window.addEventListener("resize", onResize);
    return () => {
      observer?.disconnect();
      mutation.disconnect();
      window.removeEventListener("resize", onResize);
    };
  }, [rootRef]);

  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduced(query.matches);
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, []);

  return { width, rtl, reduced };
}
