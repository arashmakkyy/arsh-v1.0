"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
  type RefObject,
} from "react";

export interface SupportLayout {
  /** Root width in px; starts at a desktop width until measured. */
  width: number;
  /** Sidebar becomes a drawer and the panel becomes an overlay sheet below 900px. */
  compact: boolean;
  /** Panel covers the whole screen and the header tightens below 600px. */
  mobile: boolean;
  /** Thread column and composer paddings tighten on narrow shells. */
  narrow: boolean;
  /** Phone breakpoint at or below 480px: tighter column, 16px subject and field. */
  tiny: boolean;
}

const DESKTOP_LAYOUT: SupportLayout = {
  width: 1280,
  compact: false,
  mobile: false,
  narrow: false,
  tiny: false,
};

const LayoutContext = createContext<SupportLayout>(DESKTOP_LAYOUT);

export function useSupportLayout(): SupportLayout {
  return useContext(LayoutContext);
}

/** Observe the screen root so layout switches follow the container, not the window. */
export function SupportLayoutProvider({
  rootRef,
  children,
}: {
  rootRef: RefObject<HTMLDivElement | null>;
  children: ReactNode;
}) {
  const [width, setWidth] = useState(DESKTOP_LAYOUT.width);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const measure = () => {
      const next = root.clientWidth || window.innerWidth;
      setWidth((current) => (current === next ? current : next));
    };
    measure();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure);
      return () => window.removeEventListener("resize", measure);
    }
    const observer = new ResizeObserver((entries) => {
      const next = entries[0]?.contentRect.width;
      if (typeof next === "number" && next > 0) {
        setWidth((current) => (Math.abs(current - next) < 0.5 ? current : next));
      }
    });
    observer.observe(root);
    return () => observer.disconnect();
  }, [rootRef]);

  const layout = useMemo<SupportLayout>(
    () => ({
      width,
      compact: width < 900,
      mobile: width <= 599,
      narrow: width <= 772 || (width >= 900 && width <= 1016),
      tiny: width <= 480,
    }),
    [width],
  );

  return <LayoutContext.Provider value={layout}>{children}</LayoutContext.Provider>;
}
