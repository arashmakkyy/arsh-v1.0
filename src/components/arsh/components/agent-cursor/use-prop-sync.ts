"use client";

import { useEffect, useRef } from "react";
import type { RefObject } from "react";
import { blocksEqual } from "./helpers";
import type { AgentCursorPhase, DocBlock } from "./types";

export interface PropSyncOptions {
  propDoc: DocBlock[];
  active: boolean;
  phase: AgentCursorPhase;
  docRef: RefObject<DocBlock[]>;
  baselineRef: RefObject<DocBlock[]>;
  setDoc: (blocks: DocBlock[]) => void;
  resetToIdle: () => void;
  onExternalChange: () => void;
}

/**
 * Keeps the played document in step with the `blocks` prop.
 * Changes that arrive mid run are held until the run settles; an accepted document echoed back is a no-op.
 */
export function usePropSync({
  propDoc,
  active,
  phase,
  docRef,
  baselineRef,
  setDoc,
  resetToIdle,
  onExternalChange,
}: PropSyncOptions): void {
  const lastPropRef = useRef(propDoc);
  const pendingPropRef = useRef<DocBlock[] | null>(null);

  useEffect(() => {
    if (lastPropRef.current === propDoc) return;
    const same = blocksEqual(propDoc, lastPropRef.current);
    lastPropRef.current = propDoc;
    if (same) return;
    if (active) {
      pendingPropRef.current = propDoc;
      return;
    }
    if (blocksEqual(propDoc, docRef.current)) return;
    setDoc(propDoc);
    baselineRef.current = propDoc;
    if (phase !== "idle") resetToIdle();
    onExternalChange();
  }, [propDoc, active, phase, docRef, baselineRef, resetToIdle, onExternalChange, setDoc]);

  useEffect(() => {
    if (active) return;
    const pendingProp = pendingPropRef.current;
    if (!pendingProp) return;
    pendingPropRef.current = null;
    if (blocksEqual(pendingProp, docRef.current)) return;
    setDoc(pendingProp);
    baselineRef.current = pendingProp;
    onExternalChange();
  }, [active, docRef, baselineRef, onExternalChange, setDoc]);
}
