import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SAMPLE_COUNTS, SAMPLE_ITEMS, SAMPLE_RANGES } from "./sample-data";
import type { CatchUpItem, CatchUpProps, CatchUpSource } from "./types";
import { SOURCE_ORDER } from "./types";
export type Phase = "idle" | "reading" | "streaming" | "ready" | "done" | "error";
const READ_STEP_MS = 520;
const WORD_TICK_MS = 34;
const WORDS_PER_TICK = 4;
function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
}
export function useCatchUp(props: CatchUpProps) {
  const ranges = props.ranges ?? SAMPLE_RANGES;
  const counts = props.counts ?? SAMPLE_COUNTS;
  const reduced = useReducedMotion();
  const [innerRange, setInnerRange] = useState(
    props.defaultRange ?? ranges[Math.min(1, ranges.length - 1)]?.value ?? "3d",
  );
  const range = props.range ?? innerRange;
  const [phase, setPhase] = useState<Phase>("idle");
  const [items, setItems] = useState<CatchUpItem[]>([]);
  const [readSources, setReadSources] = useState<CatchUpSource[]>([]);
  const [wordsShown, setWordsShown] = useState(0);
  const [leaving, setLeaving] = useState<string[]>([]);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [totalCleared, setTotalCleared] = useState(0);
  const abortRef = useRef<AbortController | null>(null);
  const timers = useRef<number[]>([]);
  const startedRef = useRef(false);
  const rootRef = useRef<HTMLElement | null>(null);
  const total = useMemo(
    () =>
      SOURCE_ORDER.reduce(
        (sum, s) => sum + (counts[range]?.[s] ?? 0),
        0,
      ),
    [counts, range],
  );
  const totalWords = useMemo(
    () => items.reduce((n, i) => n + i.text.split(/\s+/).length, 0),
    [items],
  );
  const needsYou = items.filter((i) => i.section === "needs-you").length;
  const simulated = !props.generate;
  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };
  const finishStreaming = useCallback(
    (list: CatchUpItem[]) => {
      setPhase("ready");
      const need = list.filter((i) => i.section === "needs-you").length;
      setNotice(
        `Digest ready: ${list.length} items, ${need} need you.` +
          (simulated
            ? " Simulated, nothing was read from your accounts."
            : ""),
      );
    },
    [simulated],
  );
  const start = useCallback(
    (forRange: string) => {
      abortRef.current?.abort();
      clearTimers();
      const controller = new AbortController();
      abortRef.current = controller;
      setItems([]);
      setLeaving([]);
      setError("");
      setWordsShown(0);
      setReadSources([]);
      setPhase("reading");
      const rangeTotal = SOURCE_ORDER.reduce(
        (sum, s) => sum + (counts[forRange]?.[s] ?? 0),
        0,
      );
      setNotice(`Reading ${rangeTotal} updates.`);
      const present = SOURCE_ORDER.filter(
        (s) => (counts[forRange]?.[s] ?? 0) > 0,
      );
      const readingMs = reduced ? 0 : READ_STEP_MS * present.length;
      present.forEach((source, idx) => {
        later(
          () => setReadSources((prev) => [...prev, source]),
          reduced ? 0 : READ_STEP_MS * (idx + 1),
        );
      });
      const begin = (list: CatchUpItem[]) => {
        if (controller.signal.aborted) return;
        setItems(list);
        setTotalCleared(list.length);
        if (reduced || list.length === 0) {
          setWordsShown(Number.MAX_SAFE_INTEGER);
          finishStreaming(list);
          return;
        }
        setPhase("streaming");
        const words = list.reduce(
          (n, i) => n + i.text.split(/\s+/).length,
          0,
        );
        let shown = 0;
        const tick = () => {
          shown += WORDS_PER_TICK;
          setWordsShown(shown);
          if (shown >= words) finishStreaming(list);
          else later(tick, WORD_TICK_MS);
        };
        later(tick, WORD_TICK_MS);
      };
      if (props.generate) {
        const startedAt = Date.now();
        props
          .generate(forRange, controller.signal)
          .then((list) => {
            const wait = Math.max(0, readingMs - (Date.now() - startedAt));
            later(() => begin(list), wait);
          })
          .catch((err: unknown) => {
            if (controller.signal.aborted) return;
            setError(
              err instanceof Error
                ? err.message
                : "Something went wrong. Try again.",
            );
            setPhase("error");
            setNotice("The digest could not be built.");
          });
      } else {
        later(() => begin(SAMPLE_ITEMS[forRange] ?? []), readingMs + 120);
      }
    },
    [counts, finishStreaming, props, reduced],
  );
  const stop = useCallback(() => {
    abortRef.current?.abort();
    clearTimers();
    setPhase("idle");
    setReadSources([]);
    setNotice("Stopped.");
  }, []);
  const changeRange = useCallback(
    (next: string) => {
      if (next === range) return;
      setInnerRange(next);
      props.onRangeChange?.(next);
      if (phase !== "idle") start(next);
    },
    [phase, props, range, start],
  );
  const markRead = useCallback(
    (ids: string[]) => {
      props.onMarkRead?.(ids);
      setLeaving((prev) => [...prev, ...ids]);
      later(
        () => {
          setItems((prev) => {
            const next = prev.filter((i) => !ids.includes(i.id));
            if (next.length === 0) {
              setPhase("done");
              setNotice(
                "You’re all caught up." +
                  (simulated
                    ? " Simulated, nothing was changed in your apps."
                    : ""),
              );
            } else {
              setNotice(`Marked as read. ${next.length} left.`);
            }
            return next;
          });
          setLeaving((prev) => prev.filter((id) => !ids.includes(id)));
        },
        reduced ? 0 : 210,
      );
    },
    [props, reduced, simulated],
  );
  const autoStart = props.autoStart ?? !props.generate;
  useEffect(() => {
    if (!autoStart || startedRef.current) return;
    const node = rootRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && !startedRef.current) {
          startedRef.current = true;
          observer.disconnect();
          start(range);
        }
      },
      { threshold: 0.2 },
    );
    observer.observe(node);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart]);

  useEffect(
    () => () => {
      abortRef.current?.abort();
      clearTimers();
    },
    [],
  );

  return {
    ranges,
    counts,
    range,
    phase,
    items,
    readSources,
    wordsShown,
    totalWords,
    leaving,
    notice,
    error,
    total,
    needsYou,
    totalCleared,
    simulated,
    reduced,
    rootRef,
    start: () => start(range),
    stop,
    changeRange,
    markRead,
    setNotice,
  };
}
