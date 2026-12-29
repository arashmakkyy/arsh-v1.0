import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { applyDecisions } from "./data";
import type {
  CodeSuggestionDecision,
  CodeSuggestionHunk,
  CodeSuggestionProps,
  CodeSuggestionStatus,
} from "./types";

export function useSuggestion(
  props: CodeSuggestionProps,
  opts: {
    simulated: boolean;
    code: string;
    hunks: CodeSuggestionHunk[];
    autoPlay: boolean;
    reduced: boolean | null;
    rootRef: RefObject<HTMLDivElement | null>;
    codeRef: RefObject<HTMLDivElement | null>;
    acceptRefs: RefObject<Map<string, HTMLButtonElement>>;
  },
) {
  const { simulated, code, hunks, autoPlay, reduced, rootRef, codeRef, acceptRefs } = opts;
  const [decisions, setDecisions] = useState<Record<string, CodeSuggestionDecision>>({});
  const [simPhase, setSimPhase] = useState<CodeSuggestionStatus>("thinking");
  const [streamed, setStreamed] = useState(0);
  const [run, setRun] = useState(0);
  const [touched, setTouched] = useState(false);
  const [inView, setInView] = useState(false);
  const resolvedRef = useRef(false);
  const status: CodeSuggestionStatus = simulated ? simPhase : (props.status ?? "ready");
  const pending = hunks.filter(h => !decisions[h.id]);
  const done = hunks.length > 0 && pending.length === 0;
  const totalInsert = hunks.reduce((n, h) => n + (h.insert?.length ?? 0), 0);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(!!e?.isIntersecting), {
      threshold: 0.2,
    });
    io.observe(el);
    return () => io.disconnect();
  }, [rootRef]);

  useEffect(() => {
    if (!simulated || !inView) return;
    if (reduced) {
      setSimPhase("ready");
      setStreamed(totalInsert);
      return;
    }
    setDecisions({});
    resolvedRef.current = false;
    setSimPhase("thinking");
    setStreamed(0);
    let timer = window.setTimeout(() => {
      setSimPhase("streaming");
      let n = 0;
      const tick = () => {
        n += 1;
        setStreamed(n);
        timer = window.setTimeout(
          n < totalInsert ? tick : () => setSimPhase("ready"),
          n < totalInsert ? 38 : 240,
        );
      };
      timer = window.setTimeout(tick, 240);
    }, 800);
    return () => window.clearTimeout(timer);
  }, [simulated, inView, run, reduced, totalInsert]);

  useEffect(() => {
    if (!simulated && status === "thinking") {
      setDecisions({});
      resolvedRef.current = false;
    }
  }, [simulated, status]);

  const decide = useCallback(
    (ids: string[], decision: CodeSuggestionDecision, focusNext = true) => {
      setDecisions(prev => {
        const next = { ...prev };
        for (const id of ids) if (!next[id]) next[id] = decision;
        const nextCode = applyDecisions(code, hunks, next);
        for (const id of ids) {
          const hunk = hunks.find(h => h.id === id);
          if (hunk && !prev[id]) props.onDecision?.(hunk, decision, nextCode);
        }
        const remaining = hunks.filter(h => !next[h.id]);
        if (hunks.length && remaining.length === 0 && !resolvedRef.current) {
          resolvedRef.current = true;
          props.onResolve?.({
            code: nextCode,
            accepted: hunks.filter(h => next[h.id] === "accepted").map(h => h.id),
            rejected: hunks.filter(h => next[h.id] === "rejected").map(h => h.id),
          });
        }
        if (focusNext && rootRef.current?.contains(document.activeElement)) {
          window.setTimeout(() => {
            const target = remaining[0] && acceptRefs.current.get(remaining[0].id);
            if (!target) return codeRef.current?.focus();
            // The next bar may sit below the code area's max-height clip;
            // scroll it in (unhiding it) before moving focus.
            target.scrollIntoView({ block: "nearest" });
            window.setTimeout(() => target.focus(), 120);
          }, 30);
        }
        return next;
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [code, hunks],
  );

  useEffect(() => {
    if (!simulated || !autoPlay || touched || reduced || !inView) return;
    if (status === "ready" && pending.length > 0) {
      const t = window.setTimeout(
        () => {
          if (run % 2 === 1) decide(pending.map(h => h.id), "accepted", false);
          else {
            const decidedCount = hunks.length - pending.length;
            decide([pending[0]!.id], decidedCount % 2 === 0 ? "accepted" : "rejected", false);
          }
        },
        pending.length === hunks.length ? 1100 : 750,
      );
      return () => window.clearTimeout(t);
    }
    if (done) {
      const t = window.setTimeout(() => setRun(r => r + 1), 2600);
      return () => window.clearTimeout(t);
    }
  }, [simulated, autoPlay, touched, reduced, inView, status, pending, done, run, hunks.length, decide]);

  return {
    decisions,
    status,
    pending,
    done,
    totalInsert,
    streamed,
    decide,
    setTouched,
    stop: () => {
      if (simulated) {
        setTouched(true);
        setSimPhase("ready");
        setStreamed(totalInsert);
      } else props.onStop?.();
    },
    regenerate: () => {
      if (simulated) {
        setTouched(false);
        setRun(r => r + 1);
      } else props.onRegenerate?.();
    },
  };
}
