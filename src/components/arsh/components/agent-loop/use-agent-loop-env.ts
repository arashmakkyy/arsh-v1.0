"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import type { RefObject } from "react";
import { SSR_CONTAINER_WIDTH } from "./geometry";

export interface AgentLoopEnvironment {
  containerWidth: number;
  rtl: boolean;
  reduced: boolean;
  reducedReady: boolean;
}

export function useAgentLoopEnvironment(
  measureRef: RefObject<HTMLDivElement | null>,
): AgentLoopEnvironment {
  const [containerWidth, setContainerWidth] = useState(SSR_CONTAINER_WIDTH);
  const [rtl, setRtl] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [reducedReady, setReducedReady] = useState(false);

  useLayoutEffect(() => {
    const node = measureRef.current;
    if (!node) return;

    const read = (measured?: number) => {
      const width = measured ?? node.getBoundingClientRect().width;
      if (width > 0) {
        setContainerWidth((previous) =>
          Math.abs(previous - width) > 0.25 ? width : previous,
        );
      }
      const nextRtl = getComputedStyle(node).direction === "rtl";
      setRtl((previous) => (previous === nextRtl ? previous : nextRtl));
    };

    read();

    let observer: ResizeObserver | undefined;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver((entries) => {
        read(entries[0]?.contentRect.width);
      });
      observer.observe(node);
    }

    const mutation = new MutationObserver(() => read());
    const ancestors = new Set<Element>();
    for (let current = node.parentElement; current; current = current.parentElement) {
      ancestors.add(current);
    }
    ancestors.add(document.documentElement);
    for (const target of ancestors) {
      mutation.observe(target, { attributes: true, attributeFilter: ["dir"] });
    }

    const onResize = () => read();
    window.addEventListener("resize", onResize);
    return () => {
      observer?.disconnect();
      mutation.disconnect();
      window.removeEventListener("resize", onResize);
    };
  }, [measureRef]);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      setReduced(query.matches);
      setReducedReady(true);
    };
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, []);

  return { containerWidth, rtl, reduced, reducedReady };
}
