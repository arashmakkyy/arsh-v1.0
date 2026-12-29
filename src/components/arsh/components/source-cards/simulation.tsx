import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { SourceCards, SourceCitation } from "./source-cards";
import { EMPTY_QUERY, EMPTY_QUESTION, SAMPLE_ERROR, SAMPLE_QUERY, SAMPLE_QUESTION, SAMPLE_SOURCES } from "./sample-sources";

export interface SourceCardsSimulationProps {
  scenario?: "live" | "error" | "empty";
  className?: string;
}

const ANSWER: Array<{ text: string; code?: boolean; cite?: number }> = [
  { text: "Use " },
  { text: "request.text()", code: true },
  { text: " to read the body before parsing JSON.", cite: 2 },
  { text: " Changing a single byte can invalidate the signature.", cite: 6 },
];

export function SourceCardsSimulation({ scenario = "live", className }: SourceCardsSimulationProps) {
  const reduced = useReducedMotion();
  const [elapsed, setElapsed] = useState(reduced ? 99999 : 0);
  const [stopped, setStopped] = useState(false);
  const [highlighted, setHighlighted] = useState<number | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const visibleRef = useRef(true);

  useEffect(() => { setElapsed(reduced ? 99999 : 0); setStopped(false); setHighlighted(null); }, [scenario, reduced]);
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { visibleRef.current = !!e?.isIntersecting; }, { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (stopped || reduced) return;
    const t = setInterval(() => {
      if (!visibleRef.current || document.hidden) return;
      setElapsed((e) => {
        const next = e + 100;
        if (scenario === "live" && next > 8600) return 0;
        return next;
      });
    }, 100);
    return () => clearInterval(t);
  }, [stopped, reduced, scenario]);

  const live = scenario === "live";
  const count = live
    ? Math.min(SAMPLE_SOURCES.length, Math.floor(elapsed / 230))
    : scenario === "error" ? Math.min(2, Math.floor(elapsed / 350)) : 0;
  const status = live
    ? (elapsed < 1600 ? "searching" : "done")
    : scenario === "error" ? (elapsed < 1100 ? "searching" : "error") : (elapsed < 1400 ? "searching" : "done");
  const tourHighlight = live && !stopped
    ? (elapsed >= 3800 && elapsed < 5200 ? 2 : elapsed >= 5400 && elapsed < 6800 ? 6 : null)
    : null;
  const answerChars = live ? Math.max(0, Math.min(1, (elapsed - 1700) / 1500)) : 0;
  const totalChars = ANSWER.reduce((a, t) => a + t.text.length, 0);
  let budget = Math.floor(answerChars * totalChars);

  return (
    <div
      ref={rootRef}
      className={`@container w-full ${className ?? ""}`}
      onPointerDown={() => setStopped(true)}
      onKeyDown={() => setStopped(true)}
    >
      <div className="flex w-full flex-col gap-3 rounded-[20px] border border-border-subtle bg-surface px-6 pb-4 pt-6 [@container(max-width:559px)]:rounded-none [@container(max-width:559px)]:border-0 [@container(max-width:559px)]:bg-transparent [@container(max-width:559px)]:px-0 [@container(max-width:559px)]:py-2">
        <p className="text-[13px] font-medium leading-[19px] text-foreground">
          <bdi dir="ltr">{scenario === "empty" ? EMPTY_QUESTION : SAMPLE_QUESTION}</bdi>
        </p>
        <SourceCards
          sources={SAMPLE_SOURCES.slice(0, count)}
          status={status}
          total={live ? SAMPLE_SOURCES.length : scenario === "error" ? SAMPLE_SOURCES.length : undefined}
          query={scenario === "empty" ? EMPTY_QUERY : SAMPLE_QUERY}
          duration={live && status === "done" ? 1600 : undefined}
          error={scenario === "error" ? SAMPLE_ERROR : undefined}
          highlighted={stopped || !live ? highlighted : tourHighlight}
          onHighlightChange={setHighlighted}
          onSourceClick={() => undefined}
          onRetry={() => { setElapsed(0); setStopped(false); }}
        >
          {live && status === "done" && answerChars > 0 ? (
            <p dir="auto" className="text-[13px] leading-[19px] text-foreground">
              {ANSWER.map((token, i) => {
                if (budget <= 0) return null;
                const take = Math.min(budget, token.text.length);
                budget -= take;
                const text = token.text.slice(0, take);
                const done = take === token.text.length;
                return (
                  <span key={i}>
                    {token.code ? (
                      <code className="rounded-[5px] bg-surface-muted px-[5px] py-px font-mono text-[11px] leading-[19px]">
                        <bdi dir="ltr">{text}</bdi>
                      </code>
                    ) : (
                      <bdi dir="ltr">{text}</bdi>
                    )}
                    {done && token.cite && <SourceCitation n={token.cite} />}
                  </span>
                );
              })}
            </p>
          ) : undefined}
        </SourceCards>
        <p className="text-xs leading-[18px] text-muted">Simulated search</p>
        <span aria-live="polite" className="sr-only">Simulated search. Card clicks open nothing.</span>
      </div>
    </div>
  );
}
