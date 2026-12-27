"use client";

import { useCallback, useLayoutEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { animate, useMotionValue, useMotionValueEvent } from "motion/react";
import { motionTokens } from "./motion";

interface GhostWidths {
  collapsed: number;
  expanded: number;
}

const INITIAL: GhostWidths = { collapsed: 0, expanded: 0 };

function evenWidth(value: number): number {
  return 2 * Math.ceil(value / 2);
}

export function useShellSize(input: {
  rootRef: RefObject<HTMLElement | null>;
  surfaceRef: RefObject<HTMLElement | null>;
  collapsedRef: RefObject<HTMLDivElement | null>;
  expandedRef: RefObject<HTMLDivElement | null>;
  expanded: boolean;
  reduced: boolean;
  panelMin: number;
  bodyHeight: number;
}) {
  const {
    rootRef,
    surfaceRef,
    collapsedRef,
    expandedRef,
    expanded,
    reduced,
    panelMin,
    bodyHeight,
  } = input;
  const [ghosts, setGhosts] = useState<GhostWidths>(INITIAL);
  const [parentWidth, setParentWidth] = useState(0);

  useLayoutEffect(() => {
    const collapsed = collapsedRef.current;
    const expandedGhost = expandedRef.current;
    const parent = rootRef.current?.parentElement;
    if (!collapsed || !expandedGhost || typeof ResizeObserver === "undefined") return;
    const ghostObserver = new ResizeObserver(() => {
      setGhosts(previous => {
        const next = {
          collapsed: evenWidth(collapsed.getBoundingClientRect().width),
          expanded: evenWidth(expandedGhost.getBoundingClientRect().width),
        };
        return previous.collapsed === next.collapsed && previous.expanded === next.expanded
          ? previous
          : next;
      });
    });
    ghostObserver.observe(collapsed);
    ghostObserver.observe(expandedGhost);
    const parentObserver = new ResizeObserver(entries => {
      const entry = entries[0];
      if (entry) setParentWidth(Math.floor(entry.contentRect.width));
    });
    if (parent) parentObserver.observe(parent);
    return () => {
      ghostObserver.disconnect();
      parentObserver.disconnect();
    };
  }, [rootRef, collapsedRef, expandedRef]);

  const width = useMotionValue<string | number>("auto");
  const surfaceWidth = useMotionValue<string | number>("max-content");
  const height = useMotionValue(40);
  const readyRef = useRef(false);
  const previousExpandedRef = useRef(expanded);
  const modeGhostRef = useRef(0);

  const compact = parentWidth > 0 && parentWidth < 400;
  const collapsedWidth = ghosts.collapsed
    ? parentWidth
      ? Math.min(ghosts.collapsed, parentWidth)
      : ghosts.collapsed
    : 0;
  const expandedWidth = parentWidth ? Math.min(parentWidth, panelMin) : panelMin;
  const surfaceTarget = expanded ? expandedWidth : collapsedWidth;
  const heightTarget = expanded && bodyHeight ? 40 + bodyHeight : 40;

  const applyFade = useCallback(
    (latest: string | number) => {
      const surface = surfaceRef.current;
      if (!surface) return;
      const current = typeof latest === "number" ? latest : modeGhostRef.current;
      const fade = Math.min(24, Math.max(0, modeGhostRef.current - current));
      surface.style.setProperty("--fade", `${fade}px`);
    },
    [surfaceRef],
  );
  useMotionValueEvent(surfaceWidth, "change", applyFade);

  useLayoutEffect(() => {
    if (!collapsedWidth) return;
    const toggled = previousExpandedRef.current !== expanded;
    previousExpandedRef.current = expanded;
    if (!readyRef.current || reduced) {
      readyRef.current = true;
      surfaceWidth.jump(surfaceTarget);
      width.jump(collapsedWidth);
      return;
    }
    animate(
      surfaceWidth,
      surfaceTarget,
      toggled ? motionTokens.spring.smooth : motionTokens.spring.snappy,
    );
    animate(width, collapsedWidth, motionTokens.spring.snappy);
  }, [surfaceTarget, collapsedWidth, expanded, reduced, surfaceWidth, width]);

  useLayoutEffect(() => {
    if (!readyRef.current || reduced) {
      height.jump(heightTarget);
    } else {
      animate(height, heightTarget, motionTokens.spring.smooth);
    }
  }, [heightTarget, reduced, height]);

  useLayoutEffect(() => {
    modeGhostRef.current = expanded ? ghosts.expanded : ghosts.collapsed;
    applyFade(surfaceWidth.get());
  }, [expanded, ghosts, applyFade, surfaceWidth]);

  return {
    width,
    surfaceWidth,
    height,
    collapsedWidth,
    expandedWidth,
    compact,
  };
}
