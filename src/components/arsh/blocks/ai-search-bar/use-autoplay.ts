import { useEffect, type RefObject } from "react";
import { useReducedMotion } from "motion/react";

interface AutoPlayArgs {
  enabled: boolean;
  suggestion?: string;
  rootRef: RefObject<HTMLDivElement | null>;
  autoPlayRef: RefObject<boolean>;
  setQuery: (value: string) => void;
  setActiveId: (id: string) => void;
  ask: (value: string) => Promise<void>;
}

/**
 * Scripted demo: type a search, ask, then a suggested question, looping
 * while on screen. Any pointer, key or focus inside the card stops it
 * (the owner flips autoPlayRef). Reduced motion plays it once.
 */
export function useAutoPlay({ enabled, suggestion, rootRef, autoPlayRef, setQuery, setActiveId, ask }: AutoPlayArgs) {
  const reduced = useReducedMotion();
  useEffect(() => {
    if (!enabled) return;
    autoPlayRef.current = true;
    let cancelled = false;
    const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
    const alive = () => !cancelled && autoPlayRef.current;
    const waitVisible = async () => {
      while (alive()) {
        const el = rootRef.current;
        const rect = el?.getBoundingClientRect();
        const onScreen = rect ? rect.bottom > 0 && rect.top < innerHeight : true;
        if (onScreen && !document.hidden) return;
        await sleep(400);
      }
    };
    const run = async () => {
      await sleep(500);
      while (alive()) {
        await waitVisible();
        if (!alive()) return;
        const target = "webhook retries";
        if (reduced) {
          setQuery(target);
        } else {
          for (let i = 1; i <= target.length && alive(); i++) {
            setQuery(target.slice(0, i));
            await sleep(42);
          }
        }
        await sleep(reduced ? 300 : 750);
        if (!alive()) return;
        await ask(target);
        await sleep(2600);
        if (!alive()) return;
        setQuery("");
        await sleep(900);
        if (!alive()) return;
        if (suggestion) {
          setActiveId("suggestion-0");
          await sleep(650);
          if (!alive()) return;
          setQuery(suggestion);
          await sleep(60);
          await ask(suggestion);
          await sleep(2600);
        }
        if (reduced) return;
        setQuery("");
        await sleep(700);
      }
    };
    void run();
    return () => {
      cancelled = true;
    };
    // The script is fixed; callbacks are stable via refs in the owner.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled]);
}
