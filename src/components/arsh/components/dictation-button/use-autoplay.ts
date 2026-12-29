import { useEffect, type RefObject } from "react";
import type { Dictation } from "./use-dictation";

interface AutoplayRefs {
  rootRef: RefObject<HTMLDivElement | null>;
  dictationRef: RefObject<Dictation>;
  sendRef: RefObject<() => Promise<void>>;
  speechEndRef: RefObject<(() => void) | undefined>;
  interactedRef: RefObject<boolean>;
}

/**
 * Scripted loop for demos: listen, insert, send, repeat — until the first
 * pointer, key or focus inside the card. Pauses while off screen.
 */
export function useAutoplay(enabled: boolean, refs: AutoplayRefs) {
  const { rootRef, dictationRef, sendRef, speechEndRef, interactedRef } = refs;
  useEffect(() => {
    if (!enabled) return;
    let alive = true;
    const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
    const inView = () => {
      const el = rootRef.current;
      if (!el) return false;
      const r = el.getBoundingClientRect();
      return r.bottom > 0 && r.top < window.innerHeight && !document.hidden;
    };
    (async () => {
      await wait(900);
      while (alive && !interactedRef.current) {
        if (!inView()) {
          await wait(600);
          continue;
        }
        const spoken = new Promise<void>((r) => {
          speechEndRef.current = r;
        });
        dictationRef.current.start();
        await Promise.race([spoken, wait(30000)]);
        if (!alive || interactedRef.current) break;
        await wait(700);
        dictationRef.current.confirm();
        await wait(2100);
        if (!alive || interactedRef.current) break;
        await sendRef.current();
        await wait(2000);
      }
    })();
    return () => {
      alive = false;
    };
  }, [enabled, rootRef, dictationRef, sendRef, speechEndRef, interactedRef]);
}
