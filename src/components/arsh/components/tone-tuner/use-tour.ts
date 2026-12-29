import { useEffect } from "react";
import type { RefObject } from "react";
import type { TonePreset, ToneSettings } from "./types";

const ORIGINAL_SETTINGS: ToneSettings = { formality: 1, detail: 1, voice: "neutral" };

/** Tours the presets while the card is on screen, until the first interaction. */
export function useToneTour(
  rootRef: RefObject<HTMLElement | null>,
  enabled: boolean,
  presets: TonePreset[],
  interactedRef: RefObject<boolean>,
  applySettings: (next: ToneSettings) => void,
) {
  useEffect(() => {
    if (!enabled) return;
    const root = rootRef.current;
    if (!root) return;
    let step = 0;
    let interval: ReturnType<typeof setInterval> | undefined;
    const tour: ToneSettings[] = [
      ...presets.map((p) => ({ formality: p.formality, detail: p.detail, voice: p.voice })),
      ORIGINAL_SETTINGS,
    ];
    const observer = new IntersectionObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      if (entry.isIntersecting && !interactedRef.current && !interval) {
        interval = setInterval(() => {
          if (interactedRef.current) return;
          applySettings(tour[step % tour.length] ?? ORIGINAL_SETTINGS);
          step++;
        }, 3000);
      } else if (!entry.isIntersecting && interval) {
        clearInterval(interval);
        interval = undefined;
      }
    }, { threshold: 0.4 });
    observer.observe(root);
    return () => { observer.disconnect(); clearInterval(interval); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled]);
}
