import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUp, Check, ChevronDown, Copy, Database, LoaderCircle, Square } from "lucide-react";
import { PostgresLogo } from "../../lib/brand-icons";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { SqlPanel, countWords, tokenizeSql } from "./sql-panel";
import { Stage, type Phase } from "./stage";
import { SAMPLE_SUGGESTIONS, matchSample } from "./sample-data";
import { DEFAULT_LABELS, type AskYourDataChart, type AskYourDataProps, type AskYourDataResult } from "./types";

const sleep = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const t = setTimeout(resolve, ms);
    signal.addEventListener("abort", () => { clearTimeout(t); reject(new DOMException("Aborted", "AbortError")); }, { once: true });
  });

export function AskYourData(props: AskYourDataProps) {
  const labels = useMemo(() => ({ ...DEFAULT_LABELS, ...props.labels }), [props.labels]);
  const source = props.source ?? { name: "analytics", dialect: "PostgreSQL" };
  const suggestions = props.suggestions ?? SAMPLE_SUGGESTIONS;
  const simulated = !props.generateSql && !props.runQuery;
  const reduced = useReducedMotion();
  const sqlId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const sqlChoice = useRef<boolean | null>(null);
  const [questionInner, setQuestionInner] = useState(props.defaultQuestion ?? "Weekly signups by plan");
  const question = props.question ?? questionInner;
  const [phase, setPhase] = useState<Phase>("idle");
  const [sql, setSql] = useState("");
  const [visibleWords, setVisibleWords] = useState(0);
  const [sqlOpen, setSqlOpen] = useState(false);
  const [result, setResult] = useState<AskYourDataResult | null>(null);
  const [error, setError] = useState<{ message: string; stage: "sql" | "query"; noMatch?: boolean } | null>(null);
  const [scanned, setScanned] = useState<{ n: number; total?: number }>({ n: 0 });
  const [insightWords, setInsightWords] = useState(0);
  const [copied, setCopied] = useState(false);
  const [announce, setAnnounce] = useState("");
  const [chartInner, setChartInner] = useState<AskYourDataChart>(props.defaultChart ?? "bar");
  const chart = props.chart ?? chartInner;
  const busy = phase === "writing" || phase === "running";
  const setQuestion = (q: string) => { setQuestionInner(q); props.onQuestionChange?.(q); };
  const setChart = (c: AskYourDataChart) => { setChartInner(c); props.onChartChange?.(c); };

  const stop = useCallback(() => {
    abortRef.current?.abort();
    setPhase((p) => (p === "writing" || p === "running" ? "idle" : p));
  }, []);

  const run = useCallback(async (q: string) => {
    const trimmed = q.trim();
    if (!trimmed) return;
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    const { signal } = ctrl;
    setError(null); setResult(null); setSql(""); setVisibleWords(0);
    setScanned({ n: 0 }); setInsightWords(0); setPhase("writing");
    if (sqlChoice.current === null) setSqlOpen(true);
    setAnnounce(`${labels.writingSql}…`);
    let stage: "sql" | "query" = "sql";
    try {
      const sample = simulated ? matchSample(trimmed) : undefined;
      if (simulated && !sample) {
        await sleep(reduced ? 60 : 650, signal);
        throw Object.assign(
          new Error(`No table in ${source.name} matches "${trimmed}". This preview knows signups, revenue and churn.`),
          { noMatch: true },
        );
      }
      let fullSql = "";
      let shown = 0;
      if (props.generateSql) {
        const out = await props.generateSql(trimmed, { signal, source });
        if (typeof out === "string") fullSql = out;
        else {
          for await (const chunk of out) {
            if (signal.aborted) throw new DOMException("Aborted", "AbortError");
            fullSql += chunk;
            shown = countWords(tokenizeSql(fullSql));
            setSql(fullSql); setVisibleWords(shown);
          }
        }
      } else fullSql = sample!.sql;
      setSql(fullSql);
      const totalWords = countWords(tokenizeSql(fullSql));
      if (reduced) setVisibleWords(totalWords);
      else {
        for (let w = shown; w < totalWords; w += 4) {
          setVisibleWords(Math.min(totalWords, w + 4));
          await sleep(34, signal);
        }
      }
      setVisibleWords(totalWords);
      stage = "query";
      setPhase("running");
      if (sqlChoice.current === null && !props.keepSqlOpen) setSqlOpen(false);
      setAnnounce(`${labels.runningQuery}…`);
      let res: AskYourDataResult;
      if (props.runQuery) {
        res = await props.runQuery(fullSql, {
          signal, question: trimmed, onProgress: (n, total) => setScanned({ n, total }),
        });
      } else {
        const target = sample!.scanned;
        const steps = reduced ? 1 : 14;
        for (let i = 1; i <= steps; i++) {
          setScanned({ n: Math.round((target * i) / steps), total: target });
          await sleep(reduced ? 10 : 55, signal);
        }
        res = sample!.result;
      }
      if (signal.aborted) return;
      setResult(res);
      if (res.chart) setChartInner(res.chart);
      setPhase("done");
      props.onResult?.(res, { question: trimmed, sql: fullSql });
      const meta = [
        res.rowCount !== undefined ? `${res.rowCount} ${labels.rows}` : "",
        res.durationMs !== undefined ? `${res.durationMs}ms` : "",
      ].filter(Boolean).join(", ");
      setAnnounce(`${res.title}${meta ? `, ${meta}` : ""}. ${res.insight ?? ""}${simulated ? ` ${labels.simulated}` : ""}`);
      const words = (res.insight ?? "").split(/\s+/).filter(Boolean).length;
      if (reduced) setInsightWords(words);
      else for (let w = 0; w < words; w += 4) {
        setInsightWords(Math.min(words, w + 4));
        await sleep(60, signal);
      }
    } catch (e) {
      if (signal.aborted || (e instanceof DOMException && e.name === "AbortError")) return;
      const err = e as Error & { noMatch?: boolean };
      setError({ message: err.message || String(e), stage, noMatch: err.noMatch });
      setPhase("error");
      setSqlOpen(false);
      props.onError?.(e, { question: trimmed, stage });
      setAnnounce(`${stage === "sql" ? labels.couldNotWrite : labels.queryFailed}. ${err.message}`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.generateSql, props.runQuery, props.keepSqlOpen, simulated, reduced, source.name, labels]);

  const autoRun = props.autoRun ?? !props.generateSql;
  const ranRef = useRef(false);
  useEffect(() => {
    if (!autoRun || ranRef.current || !rootRef.current) return;
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting) && !ranRef.current) {
        ranRef.current = true;
        void run(question);
      }
    }, { threshold: 0.35 });
    io.observe(rootRef.current);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoRun]);
  useEffect(() => () => abortRef.current?.abort(), []);

  const meta = phase === "done" && result
    ? [source.dialect,
       result.rowCount !== undefined ? `${result.rowCount} ${labels.rows}` : "",
       result.durationMs !== undefined ? `${result.durationMs}ms` : ""].filter(Boolean).join(" · ")
    : phase === "running" && sql
      ? `${source.dialect ?? ""} · ${sql.split("\n").length} ${labels.lines}`
      : `${source.dialect ?? ""} · ${source.name}`;
  const metaNarrow = phase === "done" && result?.rowCount !== undefined
    ? `${result.rowCount} ${labels.rows}` : meta;

  return (
    <div ref={rootRef}
      className={`w-full max-w-[720px] rounded-[20px] border border-border bg-surface [@media(max-width:519px)]:rounded-none [@media(max-width:519px)]:border-0 font-sans text-[13px] leading-5 tracking-[-0.005em] text-foreground [container-type:inline-size] ${props.className ?? ""}`}>
      <form className="p-3 [@container(max-width:519px)]:px-0" onSubmit={(e) => { e.preventDefault(); if (busy) stop(); else void run(question); }}>
        <label className="flex h-11 items-center gap-2.5 rounded-[14px] border border-border bg-surface-muted/35 ps-3.5 pe-[5px] transition-colors focus-within:border-accent">
          <span className="flex flex-none items-center gap-1.5 border-e border-border pe-2.5 text-secondary">
            {source.mark ?? <Database className="size-4" strokeWidth={1.5} aria-hidden="true" />}
            <span className="[@container(max-width:519px)]:hidden">{source.name}</span>
          </span>
          <input value={question} onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Escape" && busy) stop(); }}
            placeholder={props.placeholder ?? "Ask a question about your data"}
            aria-label={labels.questionFor.replace("{source}", source.name)}
            className="h-full min-w-0 flex-1 bg-transparent text-[13px] leading-5 text-foreground outline-none placeholder:text-muted [@container(max-width:519px)]:text-base" />
          <button type="submit" aria-label={busy ? labels.stop : labels.ask} disabled={!busy && !question.trim()}
            className="flex size-8 flex-none items-center justify-center rounded-lg bg-accent text-accent-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-40">
            {busy
              ? <Square className="size-3 fill-current" strokeWidth={1.5} aria-hidden="true" />
              : <ArrowUp className="size-4" strokeWidth={1.5} aria-hidden="true" />}
          </button>
        </label>
      </form>

      <section className="border-t border-border [@container(max-width:519px)]:border-t-0">
        <div className="relative flex h-12 items-center ps-4 pe-3 [@container(max-width:519px)]:ps-0 [@container(max-width:519px)]:pe-0">
          <button type="button" disabled={!sql} aria-expanded={sqlOpen} aria-controls={sqlId}
            aria-label={`${labels.generatedSql}, ${meta}`}
            onClick={() => { sqlChoice.current = !sqlOpen; setSqlOpen(!sqlOpen); }}
            className="absolute inset-0 h-full w-full cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent disabled:cursor-default" />
          <span className="pointer-events-none relative flex min-w-0 flex-1 items-center gap-2.5">
            <PostgresLogo size={16} className="flex-none" />
            <span className="font-medium">{labels.generatedSql}</span>
            <span className="truncate text-xs text-muted [@container(max-width:519px)]:hidden">{meta}</span>
            <span className="truncate text-xs text-muted [@container(min-width:520px)]:hidden">{metaNarrow}</span>
          </span>
          <span className="relative flex flex-none items-center gap-1">
            {busy ? (
              <LoaderCircle className={`size-4 text-muted ${reduced ? "" : "animate-spin"}`} strokeWidth={1.5} aria-hidden="true" />
            ) : phase === "done" ? (
              <Check className="size-4 text-success" strokeWidth={1.5} aria-hidden="true" />
            ) : null}
            <button type="button" aria-label={copied ? labels.copied : labels.copySql} disabled={!sql}
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(sql);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1600);
                } catch { /* clipboard unavailable */ }
              }}
              className="flex size-8 items-center justify-center rounded-[13px] text-secondary transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-40">
              {copied
                ? <Check className="size-4 text-success" strokeWidth={1.5} />
                : <Copy className="size-4" strokeWidth={1.5} />}
            </button>
            <ChevronDown aria-hidden="true" strokeWidth={1.5}
              className={`pointer-events-none size-4 text-muted transition-transform duration-300 ${sqlOpen ? "rotate-180" : ""}`} />
          </span>
        </div>
        <AnimatePresence initial={false}>
          {sqlOpen && sql && (
            <motion.div key="sql" initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
              transition={pickTransition(reduced, { duration: 0.3, ease: motionTokens.ease.standard })}
              className="overflow-hidden">
              <SqlPanel sql={sql} visibleWords={visibleWords} id={sqlId} />
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      <section aria-busy={busy} className="min-h-[389px] border-t border-border p-4 [@container(max-width:519px)]:min-h-0 [@container(max-width:519px)]:border-t-0 [@container(max-width:519px)]:px-0">
        <Stage phase={phase} result={result} error={error} chart={chart} setChart={setChart}
          labels={labels} sourceName={source.name} suggestions={suggestions} scanned={scanned}
          insightWords={insightWords}
          onSuggestion={(s) => { setQuestion(s); void run(s); }}
          onRetry={() => void run(question)} />
      </section>
      <span aria-live="polite" className="sr-only">{announce}</span>
    </div>
  );
}

export default AskYourData;
