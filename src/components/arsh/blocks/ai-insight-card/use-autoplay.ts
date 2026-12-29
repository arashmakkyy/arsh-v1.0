import { useEffect, type RefObject } from "react";
import type { InsightFollowUp } from "./types";
import type { Phase } from "./use-insight";

/** Autoplay loop: explain, each follow-up, hide, repeat — until interaction. */
export function useAutoplay({
  autoPlay,
  reduced,
  followUps,
  ask,
  hide,
  interacted,
  rootRef,
  phaseRef,
}: {
  autoPlay: boolean;
  reduced: boolean | null;
  followUps: InsightFollowUp[];
  ask: (followUp?: InsightFollowUp) => void;
  hide: () => void;
  interacted: RefObject<boolean>;
  rootRef: RefObject<HTMLElement | null>;
  phaseRef: RefObject<Phase>;
}) {
  useEffect(() => {
    if (!autoPlay || reduced) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;
    const visible = () => {
      const el = rootRef.current;
      if (!el) return true;
      const r = el.getBoundingClientRect();
      return r.bottom > 0 && r.top < window.innerHeight && !document.hidden;
    };
    const schedule = (fn: () => void, ms: number) => {
      timer = setTimeout(() => {
        if (cancelled || interacted.current) return;
        if (!visible()) return schedule(fn, 600);
        fn();
      }, ms);
    };
    const cycle = () => {
      if (interacted.current) return;
      ask();
      const waitDone = (next: () => void) => {
        const check = () => {
          if (cancelled || interacted.current) return;
          if (phaseRef.current === "done" || phaseRef.current === "error")
            schedule(next, 2600);
          else schedule(check, 400);
        };
        schedule(check, 1200);
      };
      const steps = followUps.map(
        (f) => () => {
          ask(f);
          waitDone(steps[followUps.indexOf(f) + 1] ?? finish);
        },
      );
      const finish = () => {
        hide();
        schedule(cycle, 2000);
      };
      waitDone(steps[0] ?? finish);
    };
    schedule(cycle, 700);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoPlay, reduced]);
}

