import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { useAutoplay } from "./use-autoplay";
import type {
  AiInsightCardProps,
  Insight,
  InsightFollowUp,
  InsightMetric,
} from "./types";

export type Phase = "closed" | "thinking" | "streaming" | "done" | "error";

export interface Word {
  text: string;
  driver?: string;
  segment: number;
}

const THINK_MS = 900;
const TICK_MS = 34;

export function useInsight({
  metric,
  insight,
  followUps,
  explain,
  onExplain,
  autoPlay,
}: {
  metric: InsightMetric;
  insight: Insight;
  followUps: InsightFollowUp[];
  explain?: AiInsightCardProps["explain"];
  onExplain?: AiInsightCardProps["onExplain"];
  autoPlay: boolean;
}) {
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState<Phase>("closed");
  const [answer, setAnswer] = useState<Insight>(insight);
  const [activeFollowUp, setActiveFollowUp] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(0);
  const [announcement, setAnnouncement] = useState("");
  const abortRef = useRef<AbortController | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const interacted = useRef(false);
  const rootRef = useRef<HTMLElement | null>(null);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const followUpRef = useRef(activeFollowUp);
  followUpRef.current = activeFollowUp;

  const words = useMemo<Word[]>(
    () =>
      answer.segments.flatMap((segment, si) =>
        segment.text
          .split(/(?<=\s)/)
          .filter(Boolean)
          .flatMap((part) =>
            part
              .split(/(\s+)/)
              .filter(Boolean)
              .map((text) => ({ text, driver: segment.driver, segment: si })),
          ),
      ),
    [answer],
  );
  const wordCount = words.filter((w) => w.text.trim()).length;
  const fullText = answer.segments.map((s) => s.text).join("");

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(setTimeout(fn, ms));
  }, []);

  const stream = useCallback(
    (next: Insight) => {
      setAnswer(next);
      setPhase("streaming");
      const total = next.segments
        .map((s) => s.text)
        .join("")
        .split(/\s+/)
        .filter(Boolean).length;
      if (reduced) {
        setRevealed(total);
        setPhase("done");
        return;
      }
      setRevealed(0);
      let count = 0;
      const tick = () => {
        count += 3 + Math.floor(Math.random() * 5);
        setRevealed(Math.min(count, total));
        if (count < total) later(tick, TICK_MS);
        else setPhase("done");
      };
      later(tick, TICK_MS);
    },
    [later, reduced],
  );

  const ask = useCallback(
    (followUp?: InsightFollowUp) => {
      clearTimers();
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setActiveFollowUp(followUp?.id ?? null);
      setPhase("thinking");
      setRevealed(0);
      setAnnouncement(
        explain
          ? `Explaining ${metric.label}.`
          : `Explaining ${metric.label}. Simulated from sample data, nothing was queried.`,
      );
      const local = followUp ? followUp.insight ?? insight : insight;
      if (!explain) {
        later(() => {
          if (!controller.signal.aborted) stream(local);
        }, reduced ? 350 : THINK_MS);
        return;
      }
      explain({ metric, followUp, signal: controller.signal })
        .then((result) => {
          if (!controller.signal.aborted) stream(result);
        })
        .catch(() => {
          if (!controller.signal.aborted) {
            setPhase("error");
            setAnnouncement("The explanation could not be loaded.");
          }
        });
    },
    [explain, insight, later, metric, reduced, stream],
  );

  const stop = useCallback(() => {
    interacted.current = true;
    clearTimers();
    abortRef.current?.abort();
    setPhase("done");
    setAnnouncement("Stopped.");
  }, []);

  const hide = useCallback(() => {
    clearTimers();
    abortRef.current?.abort();
    setPhase("closed");
    setActiveFollowUp(null);
    setRevealed(0);
  }, []);

  const interact = useCallback(() => {
    interacted.current = true;
  }, []);

  const pressExplain = useCallback(() => {
    interacted.current = true;
    onExplain?.();
    ask();
  }, [ask, onExplain]);

  const pressFollowUp = useCallback(
    (followUp: InsightFollowUp) => {
      interacted.current = true;
      onExplain?.(followUp);
      ask(followUp);
    },
    [ask, onExplain],
  );

  const retry = useCallback(() => {
    interacted.current = true;
    ask(followUps.find((f) => f.id === followUpRef.current));
  }, [ask, followUps]);

  // Announce the finished answer once streaming completes.
  useEffect(() => {
    if (phase === "done" && revealed >= wordCount && wordCount > 0) {
      setAnnouncement(`Explanation ready. ${fullText}`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  useAutoplay({
    autoPlay,
    reduced,
    followUps,
    ask,
    hide,
    interacted,
    rootRef,
    phaseRef,
  });

  useEffect(
    () => () => {
      clearTimers();
      abortRef.current?.abort();
    },
    [],
  );

  // Driver read state from the streaming position.
  let seen = 0;
  let activeDriver: string | undefined;
  const readDrivers = new Set<string>();
  for (const word of words) {
    if (!word.text.trim()) continue;
    if (seen >= revealed) break;
    seen++;
    if (word.driver) {
      readDrivers.add(word.driver);
      activeDriver = word.driver;
    }
  }
  if (phase === "done" && revealed >= wordCount) activeDriver = undefined;

  return {
    phase,
    answer,
    words,
    revealed,
    wordCount,
    activeFollowUp,
    activeDriver,
    readDrivers,
    announcement,
    rootRef,
    pressExplain,
    pressFollowUp,
    stop,
    hide,
    retry,
    interact,
  };
}
