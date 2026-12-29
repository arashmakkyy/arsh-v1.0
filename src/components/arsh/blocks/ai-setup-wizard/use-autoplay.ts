import { useEffect, type MutableRefObject } from "react";
import type { WizardGuardrail, WizardOption, WizardSource } from "./types";

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

interface AutoplayOptions {
  enabled: boolean;
  visibleRef: MutableRefObject<boolean>;
  stoppedRef: MutableRefObject<boolean>;
  reset: () => void;
  sources: WizardSource[];
  connect: (source: WizardSource) => Promise<void>;
  goTo: (step: number) => void;
  tones: WizardOption[];
  setTone: (value: string) => void;
  guardrails: WizardGuardrail[];
  setGuardrailState: (fn: (g: Record<string, boolean>) => Record<string, boolean>) => void;
  suggestions: string[];
  setQuestion: (value: string) => void;
  ask: (question: string) => Promise<void>;
  goLive: () => Promise<void>;
}

/** Self-playing simulated loop; stops for good on first interaction. */
export function useAutoplay({
  enabled, visibleRef, stoppedRef, reset, sources, connect, goTo, tones, setTone,
  guardrails, setGuardrailState, suggestions, setQuestion, ask, goLive,
}: AutoplayOptions) {
useEffect(() => {
  if (!enabled) return;
  let cancelled = false;
  const alive = () => !cancelled && !stoppedRef.current;
  const pause = async (ms: number) => {
    let left = ms;
    while (left > 0 && alive()) {
      if (visibleRef.current && !document.hidden) {
        await wait(Math.min(100, left));
        left -= 100;
      } else await wait(200);
    }
  };
  (async () => {
    while (alive()) {
      reset();
      await pause(800);
      for (const source of sources.slice(0, 3)) {
        if (!alive()) return;
        await connect(source);
        await pause(350);
      }
      if (!alive()) return;
      await pause(500);
      goTo(1);
      await pause(900);
      if (tones[1]) setTone(tones[1].value);
      await pause(800);
      const last = guardrails[guardrails.length - 1];
      if (last) setGuardrailState((g) => ({ ...g, [last.id]: true }));
      await pause(800);
      if (!alive()) return;
      goTo(2);
      await pause(800);
      const suggestion = suggestions[0] ?? "";
      for (let i = 1; i <= suggestion.length && alive(); i++) {
        setQuestion(suggestion.slice(0, i));
        await pause(24);
      }
      if (!alive()) return;
      await pause(350);
      await ask(suggestion);
      await pause(1100);
      if (!alive()) return;
      await goLive();
      await pause(2800);
    }
  })();
  return () => {
    cancelled = true;
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [enabled]);

}
