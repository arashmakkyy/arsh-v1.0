"use client";

import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import type { PointerEvent, RefObject } from "react";

export interface RootEnvironment {
  rtl: boolean;
  inView: boolean;
  resizeTick: number;
  /** Hovering or focus inside the card holds the looping demo in review. */
  engaged: boolean;
  onPointerEnter: (event: PointerEvent<HTMLElement>) => void;
  onPointerLeave: (event: PointerEvent<HTMLElement>) => void;
}

export function useRootEnvironment(rootRef: RefObject<HTMLElement | null>): RootEnvironment {
  const [rtl, setRtl] = useState(false);
  const [inView, setInView] = useState(true);
  const [resizeTick, setResizeTick] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const readDir = () => setRtl(getComputedStyle(root).direction === "rtl");
    readDir();
    const observer = new MutationObserver(readDir);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["dir"], subtree: true });
    return () => observer.disconnect();
  }, [rootRef]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let alive = true;
    let frame = 0;
    const bump = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setResizeTick((tick) => tick + 1));
    };
    const resize = typeof ResizeObserver !== "undefined" ? new ResizeObserver(bump) : null;
    resize?.observe(root);
    const intersection =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              if (entry) setInView(entry.isIntersecting);
            },
            { threshold: 0.05 },
          )
        : null;
    intersection?.observe(root);
    if (typeof document !== "undefined" && "fonts" in document) {
      document.fonts.ready.then(() => {
        if (alive) bump();
      }).catch(() => undefined);
    }
    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      resize?.disconnect();
      intersection?.disconnect();
    };
  }, [rootRef]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let frame = 0;
    const sync = () => setFocused(root.contains(document.activeElement));
    const handleFocusIn = () => {
      cancelAnimationFrame(frame);
      setFocused(true);
    };
    // Native focusout still reaches the card when React removes a focused button, unlike synthetic onBlur.
    const handleFocusOut = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(sync);
    };
    root.addEventListener("focusin", handleFocusIn);
    root.addEventListener("focusout", handleFocusOut);
    return () => {
      cancelAnimationFrame(frame);
      root.removeEventListener("focusin", handleFocusIn);
      root.removeEventListener("focusout", handleFocusOut);
    };
  }, [rootRef]);

  const onPointerEnter = useCallback((event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "touch") setHovered(true);
  }, []);
  const onPointerLeave = useCallback((event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "touch") setHovered(false);
  }, []);

  return {
    rtl,
    inView,
    resizeTick,
    engaged: hovered || focused,
    onPointerEnter,
    onPointerLeave,
  };
}
