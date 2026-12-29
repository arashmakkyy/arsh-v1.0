import { useEffect, useRef } from "react";
import type { ReplyDraftLength, ReplyDraftSuggestion, ReplyDraftTone } from "./types";
import type { ReplyDraftPhase } from "./use-reply-draft";

interface TourConfig {
  autoPlay: boolean;
  phase: ReplyDraftPhase;
  suggestions: ReplyDraftSuggestion[];
  stoppedRef: React.RefObject<boolean>;
  inViewRef: React.RefObject<boolean>;
  phaseRef: React.RefObject<ReplyDraftPhase>;
  changeTone: (tone: ReplyDraftTone) => void;
  changeLength: (length: ReplyDraftLength) => void;
  selectSuggestion: (suggestion: ReplyDraftSuggestion) => void;
  insert: () => Promise<void>;
  restart: () => void;
}

/** Simulated tour: tones, length, a second quick reply, then Insert, on a loop. */
export function useReplyDraftTour(config: TourConfig) {
  const startedRef = useRef(false);
  const configRef = useRef(config);
  configRef.current = config;
  const { autoPlay, phase } = config;

  useEffect(() => {
    if (!autoPlay || startedRef.current || phase !== "ready") return;
    startedRef.current = true;
    let cancelled = false;
    const stopped = () => cancelled || configRef.current.stoppedRef.current;
    const wait = async (ms: number) => {
      const end = Date.now() + ms;
      while (!stopped() && Date.now() < end) {
        if (configRef.current.inViewRef.current && !document.hidden) {
          await new Promise((resolve) =>
            setTimeout(resolve, Math.min(200, Math.max(0, end - Date.now()))),
          );
        } else {
          await new Promise((resolve) => setTimeout(resolve, 300));
        }
      }
    };
    const waitReady = async () => {
      while (!stopped() && configRef.current.phaseRef.current !== "ready") {
        await new Promise((resolve) => setTimeout(resolve, 200));
      }
    };
    void (async () => {
      const tour = configRef.current;
      while (!stopped()) {
        await wait(2200);
        if (stopped()) break;
        tour.changeTone("concise");
        await waitReady();
        await wait(2200);
        tour.changeTone("formal");
        await waitReady();
        await wait(2200);
        tour.changeLength("long");
        await waitReady();
        await wait(2200);
        const second = tour.suggestions[1];
        if (second) tour.selectSuggestion(second);
        await waitReady();
        await wait(2200);
        tour.changeTone("friendly");
        await waitReady();
        await wait(2200);
        tour.changeLength("short");
        await waitReady();
        await wait(2200);
        await tour.insert();
        await wait(2800);
        if (stopped()) break;
        tour.restart();
        await waitReady();
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [autoPlay, phase]);
}
