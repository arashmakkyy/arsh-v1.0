"use client";

import { useCallback, useEffect } from "react";
import type { FocusEvent, KeyboardEvent, RefObject } from "react";

export function useFocusGuard(input: {
  surfaceRef: RefObject<HTMLElement | null>;
  pillRef: RefObject<HTMLButtonElement | null>;
  expanded: boolean;
  setExpanded: (next: boolean) => void;
}) {
  const { surfaceRef, pillRef, expanded, setExpanded } = input;

  const focusPill = useCallback(() => {
    pillRef.current?.focus({ preventScroll: true });
  }, [pillRef]);

  useEffect(() => {
    if (!expanded) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (surfaceRef.current?.contains(event.target as Node)) return;
      setExpanded(false);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [expanded, surfaceRef, setExpanded]);

  const onKeyDown = useCallback(
    (event: KeyboardEvent<HTMLElement>) => {
      if (event.key !== "Escape" || !expanded) return;
      event.stopPropagation();
      setExpanded(false);
      focusPill();
    },
    [expanded, focusPill, setExpanded],
  );

  const onBlur = useCallback(
    (event: FocusEvent<HTMLElement>) => {
      if (event.relatedTarget || !expanded) return;
      const target = event.target;
      requestAnimationFrame(() => {
        if (target instanceof Node && target.isConnected) return;
        if (document.activeElement !== document.body) return;
        focusPill();
      });
    },
    [expanded, focusPill],
  );

  return { focusPill, onKeyDown, onBlur };
}
