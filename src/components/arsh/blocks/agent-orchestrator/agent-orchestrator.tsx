import { Check, LoaderCircle } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { LaneCard } from "./lane";
import { motionTokens } from "./motion";
import { deriveRun } from "./derive";
import { ModelMark, Pill, formatSeconds, mutedText } from "./parts";
import { OrchestratorHeader, SummarySection } from "./sections";
import { sampleGoal, samplePlan } from "./sample-data";
import { simulateOrchestration } from "./simulate";
import type { AgentOrchestratorProps, OrchestratorWorker } from "./types";
import { useOrchestrator } from "./use-orchestrator";
import { Wires } from "./wires";

const defaultWorkers: OrchestratorWorker[] = [
  { id: "sonnet", name: "Claude Sonnet 5.5" },
  { id: "haiku", name: "Claude Haiku 5.5" },
  { id: "gemini", name: "Gemini 3.8 Flash" },
  { id: "gpt", name: "GPT-6 Luna" },
];

export function AgentOrchestrator(props: AgentOrchestratorProps) {
  const {
    goal = sampleGoal,
    plan = samplePlan,
    workers = defaultWorkers,
    lead = { name: "Claude Opus 5.5" },
    run,
    autoStart = true,
    onComplete,
    labels = {},
    className = "",
  } = props;
  const maxConcurrency = Math.min(4, Math.max(1, workers.length));
  const [innerConcurrency, setInnerConcurrency] = useState(
    props.defaultConcurrency ?? maxConcurrency,
  );
  const concurrency = props.concurrency ?? innerConcurrency;
  const concurrencyRef = useRef(concurrency);
  concurrencyRef.current = concurrency;
  const reduced = useReducedMotion() ?? false;
  const { state, now, start, stop } = useOrchestrator({
    goal,
    plan,
    workers,
    run: run ?? simulateOrchestration,
    simulated: !run,
    concurrencyRef,
    onComplete,
  });
  const [openId, setOpenId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const rootRef = useRef<HTMLElement | null>(null);
  const flowRef = useRef<HTMLDivElement | null>(null);
  const leadMarkRef = useRef<HTMLSpanElement | null>(null);
  const summaryMarkRef = useRef<HTMLSpanElement | null>(null);
  const startedRef = useRef(false);

  useEffect(() => {
    if (!autoStart || reduced || startedRef.current) return;
    const el = rootRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && !startedRef.current) {
          startedRef.current = true;
          start();
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [autoStart, reduced, start]);

  const {
    lanes,
    active,
    queued,
    returned,
    running,
    wallMs,
    sequentialMs,
    totalTokens,
    totalCost,
    planShown,
    summaryPara,
    summaryBullets,
  } = deriveRun(state, plan, workers, concurrency, now);
  const leadPill =
    state.phase === "done" ? (
      <Pill tone="success">
        <Check size={13} aria-hidden /> {labels.done ?? "Done"}
      </Pill>
    ) : state.phase === "stopped" ? (
      <Pill tone="neutral">{labels.stopped ?? "Stopped"}</Pill>
    ) : state.phase === "merging" ? (
      <Pill tone="accent">
        <LoaderCircle size={13} className="animate-spin" aria-hidden />
        {labels.merging ?? "Merging results"}
      </Pill>
    ) : running ? (
      <Pill tone="accent">
        <LoaderCircle size={13} className="animate-spin" aria-hidden />
        <bdi dir="ltr">
          {queued
            ? (labels.workingQueued?.(active, queued) ??
              `${active} working, ${queued} queued`)
            : active
              ? (labels.working?.(active) ?? `${active} working`)
              : (labels.planning ?? "Planning")}
        </bdi>
      </Pill>
    ) : null;

  return (
    <section
      ref={rootRef}
      aria-label={goal}
      className={`w-full max-w-[880px] text-[13px] leading-5 text-foreground ${className}`}
    >
      <div className="@container">
        <div className="rounded-3xl border border-border-subtle bg-surface @max-[440px]:rounded-none @max-[440px]:border-0">
      <OrchestratorHeader
        goal={goal}
        labels={labels}
        concurrency={concurrency}
        maxConcurrency={maxConcurrency}
        running={running}
        finished={state.phase === "done" || state.phase === "stopped"}
        onConcurrency={(value) => {
          setInnerConcurrency(value);
          props.onConcurrencyChange?.(value);
        }}
        onStop={stop}
        onRun={() => {
          startedRef.current = true;
          setOpenId(null);
          start();
        }}
      />

      <div ref={flowRef} className="relative px-5 pb-[22px] pt-5">
        <Wires
          containerRef={flowRef}
          leadRef={leadMarkRef}
          summaryRef={summaryMarkRef}
          lanes={lanes}
          openId={openId}
          reduced={reduced}
        />
        <section aria-label={lead.name} className="relative">
          <div className="flex h-5 items-center gap-3">
            <span ref={leadMarkRef} className="flex size-5 items-center justify-center">
              <ModelMark name={lead.name} mark={lead.mark} size={18} />
            </span>
            <span className="min-w-0 flex-1 truncate font-medium">
              <bdi dir="ltr">{lead.name}</bdi>{" "}
              <span className="font-normal text-secondary @max-[440px]:hidden">
                {labels.lead ?? "Lead"}
              </span>
            </span>
            {leadPill}
            <span
              className={`tabular-nums @max-[440px]:hidden ${mutedText}`}
              dir="ltr"
            >
              {formatSeconds(wallMs)}
            </span>
          </div>
          <ol className="mt-2 ps-8">
            {planShown.map((subtask) => (
              <motion.li
                key={subtask.id}
                initial={reduced ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={motionTokens.spring.gentle}
                className="flex min-h-6 items-center py-[2px] text-secondary"
              >
                <bdi dir="auto" className="@min-[720px]:truncate">
                  {subtask.instruction ?? subtask.title}
                </bdi>
              </motion.li>
            ))}
          </ol>
        </section>

        <div className="relative mt-10 grid gap-2.5 @max-[719px]:ms-6 @min-[720px]:grid-cols-4">
          {lanes.map((lane) => (
            <LaneCard
              key={lane.subtask.id}
              lane={lane}
              queueIndex={lane.queueIndex}
              now={now}
              open={openId === lane.subtask.id}
              onToggle={() =>
                setOpenId(openId === lane.subtask.id ? null : lane.subtask.id)
              }
              reduced={reduced}
            />
          ))}
        </div>

        <SummarySection
          labels={labels}
          leadName={lead.name}
          leadMark={lead.mark}
          summaryMarkRef={summaryMarkRef}
          phase={state.phase}
          returned={returned}
          laneCount={lanes.length}
          summary={state.summary}
          summaryPara={summaryPara}
          summaryBullets={summaryBullets}
          totalTokens={totalTokens}
          totalCost={totalCost}
          wallMs={wallMs}
          sequentialMs={sequentialMs}
          copied={copied}
          reduced={reduced}
          onCopy={() => {
            void navigator.clipboard?.writeText(state.summary);
            setCopied(true);
            setTimeout(() => setCopied(false), 1600);
          }}
        />
      </div>
      <p aria-live="polite" className="sr-only">
        {state.announcement}
        {state.phase === "done" &&
          ` Done in ${formatSeconds(wallMs)}, ${(sequentialMs / wallMs).toFixed(1)}x faster than running in sequence.`}
      </p>
        </div>
      </div>
    </section>
  );
}
