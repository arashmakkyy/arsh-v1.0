import { useLayoutEffect, useState } from "react";
import type { RefObject } from "react";

export type LogicalDirection = "ltr" | "rtl";

/** Reads the resolved writing direction and follows ancestor dir changes without prop drilling. */
export function useLogicalDirection(ref: RefObject<HTMLElement | null>): LogicalDirection {
  const [direction, setDirection] = useState<LogicalDirection>("ltr");

  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;

    const read = () => {
      const next: LogicalDirection = getComputedStyle(node).direction === "rtl" ? "rtl" : "ltr";
      setDirection((previous) => (previous === next ? previous : next));
    };

    read();
    if (typeof MutationObserver === "undefined") return;
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["dir"],
      subtree: true,
    });
    return () => observer.disconnect();
  }, [ref]);

  return direction;
}
