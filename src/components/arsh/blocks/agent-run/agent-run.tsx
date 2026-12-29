import { ChevronDown, RotateCcw } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { ClaudeLogo } from "./brand-icons";
import { cn } from "./cn";
import { DEFAULT_LABELS } from "./labels";
import { FoldIcon, StatusPill } from "./marks";
import { motionTokens, pickTransition } from "./motion";
import { formatClock, PrimaryButton } from "./parts";
import { RunResultView } from "./result";
import { sampleScript } from "./sample-data";
import { stepLabel, StepRow } from "./step-row";
import type { AgentRunProps, ProposedChange } from "./types";
import { useSimulatedRun } from "./use-simulated-run";

export function AgentRun({
  task = "Add rate limiting to the public API",
  model = { name: "Claude Sonnet 5.5" },
  script = sampleScript,
  run,
  autoPlay = true,
  onApprove,
  onReject,
  onOpenPullRequest,
  onRestart,
  labels: labelOverrides,
  className,
}: AgentRunProps) {
  const labels = useMemo(() => ({ ...DEFAULT_LABELS, ...labelOverrides }), [labelOverrides]);
  const rootRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const sim = useSimulatedRun(script, { running: inView && !run });
  const state = run ?? sim.state;
  const [openIds, setOpenIds] = useState<Set<string>>(new Set());
  const [showEarlier, setShowEarlier] = useState(false);
  const [showAllDone, setShowAllDone] = useState(false);
  const [prAnnouncement, setPrAnnouncement] = useState("");
  const rowRefs = useRef(new Map<string, HTMLButtonElement>());
  const reduced = useReducedMotion();
  const startedRef = useRef(false);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => setInView(entries.some((e) => e.isIntersecting)),
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!run && autoPlay && inView && !startedRef.current) {
      startedRef.current = true;
      sim.start();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, autoPlay, run]);

  const status = state.status;
  const statusLabel =
    status === "waiting" ? labels.waiting
    : status === "done" ? labels.done
    : status === "stopped" ? labels.stopped
    : labels.working;

  const finished = state.steps.filter((s) => s.status === "done" || s.status === "sent-back");
  const current = state.steps.find((s) => s.status === "running" || s.status === "waiting");
  const doneLike = status === "done" || status === "stopped";
  const earlierCount = doneLike ? 0 : Math.max(0, finished.length - 4);
  const visibleFinished = doneLike
    ? showAllDone ? finished : []
    : showEarlier ? finished : finished.slice(earlierCount);
  const visibleSteps = current ? [...visibleFinished, current] : visibleFinished;
  const elapsedSeconds = Math.floor(state.elapsedMs / 1000);

  const announcement = useMemo(() => {
    if (run) return "";
    if (sim.announcement === "waiting") {
      const change = current?.change;
      return labels.waitingAnnouncement(change?.files.length ?? 0);
    }
    if (sim.announcement === "done") {
      const t = state.result?.tests;
      return labels.doneAnnouncement(elapsedSeconds, t?.passed ?? 0, t?.total ?? 0);
    }
    if (sim.announcement === "stopped") return labels.stoppedAnnouncement;
    return sim.announcement;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sim.announcement, labels]);

  const focusStep = (id: string) =>
    requestAnimationFrame(() => rowRefs.current.get(id)?.focus());

  const handleApprove = (change: ProposedChange) => {
    onApprove?.(change);
    if (!run) sim.approve(change);
    if (current) focusStep(current.id);
  };
  const handleReject = (change: ProposedChange, reason: string) => {
    onReject?.(change, reason);
    if (!run) sim.reject(change, reason);
    if (current) focusStep(current.id);
  };
  const handleRestart = () => {
    onRestart?.();
    setOpenIds(new Set());
    setShowEarlier(false);
    setShowAllDone(false);
    setPrAnnouncement("");
    if (!run) sim.restart();
  };
  const toggle = (id: string) =>
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <section
      ref={rootRef}
      aria-label={task}
      className={cn(
        "@container w-full max-w-[720px] overflow-hidden rounded-[20px] border border-border bg-surface text-foreground shadow-[var(--shadow-resting)]",
        "max-[519px]:rounded-none max-[519px]:border-0 max-[519px]:shadow-none",
        className,
      )}
    >
      <header className="border-b border-border-subtle pt-4 pe-4 pb-3.5 ps-6 max-[519px]:ps-4">
        <div className="flex items-start gap-3">
          <h3 className="min-w-0 flex-1 truncate font-display text-[15px] leading-[16.5px] font-medium" dir="auto">
            {task}
          </h3>
          <button
            type="button"
            aria-label={labels.restart}
            title={labels.restart}
            onClick={handleRestart}
            className="-mt-1 -me-1 grid size-7 shrink-0 place-items-center rounded-full text-muted outline-none transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent/50"
          >
            <RotateCcw className="size-4" aria-hidden />
          </button>
        </div>
        <div className="mt-2.5 flex items-center gap-3">
          <span className="flex min-w-0 flex-1 items-center gap-1.5 text-[13px] leading-[19px] text-secondary">
            {model.mark ?? <ClaudeLogo size={15} className="shrink-0" />}
            <bdi dir="ltr" className="truncate">{model.name}</bdi>
          </span>
          {status !== "idle" && <StatusPill status={status} label={statusLabel} />}
          <span className="w-8 shrink-0 text-end text-[13px] text-muted tabular-nums" dir="ltr">
            {formatClock(state.elapsedMs)}
          </span>
        </div>
      </header>

      {status === "idle" ? (
        <div className="flex justify-center px-6 py-10">
          <PrimaryButton
            onClick={() => {
              startedRef.current = true;
              sim.start();
            }}
          >
            {labels.start}
          </PrimaryButton>
        </div>
      ) : (
        <div className="px-2 py-1.5">
          {(earlierCount > 0 || doneLike) && (
            <button
              type="button"
              aria-expanded={doneLike ? showAllDone : showEarlier}
              onClick={() =>
                doneLike
                  ? setShowAllDone((v) => !v)
                  : setShowEarlier((v) => !v)
              }
              className="flex h-9 w-full items-center gap-2.5 rounded-[10px] px-4 text-start text-[13px] leading-[19px] font-medium text-secondary outline-none transition-colors hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-accent/60"
            >
              <FoldIcon />
              <bdi dir="ltr">
                {doneLike
                  ? labels.stepsSummary(state.steps.length, elapsedSeconds)
                  : labels.earlierSteps(earlierCount)}
              </bdi>
              <ChevronDown
                aria-hidden
                className={cn(
                  "size-3.5 text-muted transition-transform duration-200",
                  (showEarlier || showAllDone) && "rotate-180",
                )}
              />
            </button>
          )}
          <ol aria-label={labels.steps}>
            {visibleSteps.map((step) => (
              <motion.li
                key={step.id}
                initial={reduced ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={pickTransition(reduced, motionTokens.spring.smooth)}
              >
                <StepRow
                  step={step}
                  labels={labels}
                  open={openIds.has(step.id)}
                  onToggle={toggle}
                  onApprove={handleApprove}
                  onReject={handleReject}
                  rowRef={(el) => {
                    if (el) rowRefs.current.set(step.id, el);
                    else rowRefs.current.delete(step.id);
                  }}
                />
              </motion.li>
            ))}
          </ol>
          {status === "done" && state.result && (
            <RunResultView
              result={state.result}
              labels={labels}
              onOpenPullRequest={onOpenPullRequest}
              announce={setPrAnnouncement}
            />
          )}
          {status === "stopped" && (
            <p className="px-4 py-3 text-[13px] text-secondary" dir="auto">
              {labels.stoppedAnnouncement}
            </p>
          )}
        </div>
      )}

      <p aria-live="polite" className="sr-only">
        {announcement ||
          (current ? `${stepLabel(current, labels).verb} ${stepLabel(current, labels).target ?? ""}` : "")}
      </p>
      <p aria-live="polite" className="sr-only">
        {prAnnouncement}
      </p>
    </section>
  );
}

export default AgentRun;
