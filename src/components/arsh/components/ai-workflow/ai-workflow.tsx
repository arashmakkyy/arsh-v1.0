import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Play, Square } from "lucide-react";
import { pickTransition } from "../../lib/motion-tokens";
import { AddStepMenu } from "./add-menu";
import { DEFAULT_LABELS } from "./labels";
import { AppMark, CheckGlyph, CircleAlertGlyph, RotateGlyph } from "./marks";
import { workflowSampleCatalog, workflowSampleSteps } from "./defaults";
import { PathTabs } from "./path-tabs";
import { StepRow } from "./step-row";
import { useWorkflowRun } from "./use-run";
import {
  formatDuration,
  type AiWorkflowProps,
  type WorkflowCatalogItem,
  type WorkflowStep,
} from "./types";

let uid = 0;
const nextId = () => `step-${Date.now()}-${uid += 1}`;

export function AiWorkflow({
  title = "Escalate urgent support email",
  description = "Runs on every new email to support@northwind.dev",
  steps: controlled,
  defaultSteps = workflowSampleSteps,
  onStepsChange,
  catalog = workflowSampleCatalog,
  onRunStep,
  onRunComplete,
  loading = false,
  autoPlay = true,
  editable = true,
  labels: labelOverrides,
  className = "",
}: AiWorkflowProps) {
  const labels = useMemo(() => ({ ...DEFAULT_LABELS, ...labelOverrides }), [labelOverrides]);
  const [internal, setInternal] = useState<WorkflowStep[]>(defaultSteps);
  const steps = controlled ?? internal;
  const branch = steps.find((s) => s.kind === "branch");
  const [selectedPath, setSelectedPath] = useState<string | null>(null);
  const activePath = branch?.paths?.find((p) => p.id === selectedPath) ?? branch?.paths?.[0] ?? null;
  const [announcement, setAnnouncement] = useState("");
  const announce = useCallback((m: string) => setAnnouncement(m), []);
  const reduced = useReducedMotion();
  const rootRef = useRef<HTMLElement>(null);
  const interactedRef = useRef(false);
  const { statuses, phase, totalMs, connector, run, stop } = useWorkflowRun({
    steps, selectedPath: activePath?.id ?? null, onRunStep, onRunComplete,
    reduced: !!reduced, announce, labels,
  });

  const updateSteps = useCallback((next: WorkflowStep[]) => {
    if (!controlled) setInternal(next);
    onStepsChange?.(next);
  }, [controlled, onStepsChange]);

  // Autoplay while in view, repeating until first interaction inside the card.
  useEffect(() => {
    if (!autoPlay || loading || steps.length === 0) return;
    const el = rootRef.current;
    if (!el) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let visible = false;
    const schedule = () => {
      if (!visible || interactedRef.current) return;
      void run();
      timer = setTimeout(schedule, 9000);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
      if (visible) schedule();
      else { clearTimeout(timer); stop(); }
    }, { threshold: 0.35 });
    observer.observe(el);
    return () => { observer.disconnect(); clearTimeout(timer); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoPlay, loading]);

  const addStep = (item: WorkflowCatalogItem) => {
    const step: WorkflowStep = { ...item, id: nextId() };
    if (branch && activePath && item.kind !== "trigger") {
      updateSteps(steps.map((s) => s.id === branch.id
        ? { ...s, paths: s.paths?.map((p) => p.id === activePath.id ? { ...p, steps: [...p.steps, step] } : p) }
        : s));
    } else {
      updateSteps([...steps, step]);
    }
  };

  const removeStep = (id: string) => {
    updateSteps(steps
      .filter((s) => s.id !== id)
      .map((s) => s.paths
        ? { ...s, paths: s.paths.map((p) => ({ ...p, steps: p.steps.filter((st) => st.id !== id) })) }
        : s));
  };

  const running = phase === "running";
  const footerText = loading ? labels.loadingSteps
    : steps.length === 0 ? labels.noSteps
    : running ? labels.runningTest
    : phase === "passed" ? labels.passedIn(formatDuration(totalMs))
    : phase === "failed" ? labels.failedAt(steps.flatMap((s) => [s, ...(s.paths?.flatMap((p) => p.steps) ?? [])]).find((s) => statuses[s.id]?.state === "failed")?.title ?? "")
    : phase === "stopped" ? labels.stoppedNote
    : onRunStep ? "" : labels.simulatedNote;

  const renderStep = (step: WorkflowStep, isLast: boolean) => (
    <StepRow
      key={step.id}
      step={step}
      status={statuses[step.id] ?? { state: "idle" }}
      labels={labels}
      editable={editable}
      isLast={isLast}
      connectorActive={connector === step.id}
      railFilled={statuses[step.id]?.state === "done"}
      onRemove={() => removeStep(step.id)}
      onRetry={() => void run(step.id)}
    >
      {step.kind === "branch" ? (
        <PathTabs step={step} activePathId={activePath?.id ?? null} onSelect={setSelectedPath} />
      ) : null}
    </StepRow>
  );

  return (
    <section
      ref={rootRef}
      aria-label={title}
      aria-busy={running || loading}
      onPointerDownCapture={() => { interactedRef.current = true; }}
      onKeyDownCapture={() => { interactedRef.current = true; }}
      className={`w-full max-w-[640px] overflow-hidden rounded-[20px] border border-border bg-surface text-[12px] leading-5 text-foreground [letter-spacing:-0.003em] max-[480px]:rounded-none max-[480px]:border-0 max-[480px]:bg-transparent ${className}`}
    >
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-border-subtle py-3 pe-3 ps-4">
        <div className="min-w-0">
          <h3 className="truncate text-[13px] font-medium leading-[14px]">{title}</h3>
          <p className="truncate text-[12px] leading-4 text-muted">{description}</p>
        </div>
        <button
          type="button"
          disabled={loading || steps.length === 0}
          onClick={() => (running ? stop() : void run())}
          className={`inline-flex h-8 w-28 shrink-0 max-[480px]:w-auto items-center justify-center gap-2 rounded-[13px] border px-3 text-[13px] font-medium transition focus-visible:outline-2 focus-visible:outline-focus disabled:pointer-events-none disabled:opacity-50 ${running ? "border-border bg-surface text-foreground hover:bg-surface-muted" : "border-accent bg-accent text-accent-foreground hover:bg-accent-strong"}`}
        >
          {running
            ? <><Square aria-hidden size={12} strokeWidth={1.5} />{labels.stop}</>
            : phase === "passed" || phase === "failed"
              ? <><RotateGlyph size={14} />{labels.runAgain}</>
              : <><Play aria-hidden size={14} strokeWidth={1.5} />{labels.testRun}</>}
        </button>
      </header>

      {loading ? (
        <ol aria-label={labels.loadingSteps} className="px-2 py-3">
          {[302, 371, 255].map((width, i) => (
            <li key={width} className={`relative ps-[9px] pe-2 ${i > 0 ? "pt-4" : ""}`}>
              {i < 2 ? <span aria-hidden className="absolute start-[16px] top-full h-4 w-px bg-border" /> : null}
              <div className="flex h-8 items-center gap-2.5 px-2">
                <span className="size-4 shrink-0 animate-pulse rounded bg-surface-muted" />
                <span className="h-2 max-w-full animate-pulse rounded bg-surface-muted" style={{ width }} />
              </div>
            </li>
          ))}
        </ol>
      ) : steps.length === 0 ? (
        <div className="px-2 pb-3 pt-4">
          <p className="px-2 text-[12px] font-medium leading-5">{labels.startWithTrigger}</p>
          <p className="px-2 text-[12px] leading-[18px] text-muted">{labels.startWithTriggerHint}</p>
          <ul className="mt-2">
            {catalog.filter((c) => c.kind === "trigger").map((item) => (
              <li key={item.title}>
                <button
                  type="button"
                  onClick={() => addStep(item)}
                  className="flex h-8 w-full items-center gap-2.5 rounded-[10px] px-2 text-start transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-focus"
                >
                  <AppMark app={item.app} />
                  <span className="text-[12px] font-medium">{item.title}</span>
                  {item.detail ? <span className="truncate text-[12px] text-muted max-[480px]:hidden">{item.detail}</span> : null}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <ol className="px-2 py-2">
          {steps.map((step, i) => (
            <div key={step.id}>
              {renderStep(step, i === steps.length - 1 && !(step.kind === "branch" && activePath && activePath.steps.length > 0))}
              {step.kind === "branch" && activePath ? (
                <AnimatePresence mode="wait" initial={false}>
                  <motion.ol
                    key={activePath.id}
                    aria-label={activePath.label}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={pickTransition(reduced, { duration: 0.16 })}
                  >
                    {activePath.steps.map((st, j) => renderStep(st, j === activePath.steps.length - 1))}
                  </motion.ol>
                </AnimatePresence>
              ) : null}
            </div>
          ))}
        </ol>
      )}

      <footer className="flex min-h-11 items-center justify-between gap-3 border-t border-border-subtle py-2 pe-2 ps-4">
        <p className="flex min-w-0 items-center gap-1.5 truncate text-[12px] text-secondary" aria-hidden>
          {phase === "passed" ? <CheckGlyph size={14} className="shrink-0 text-success" /> : null}
          {phase === "failed" ? <CircleAlertGlyph size={14} className="shrink-0 text-danger" /> : null}
          {running ? <Play aria-hidden size={11} strokeWidth={1.5} className="shrink-0 text-accent" /> : null}
          <span className="truncate">{footerText}{phase === "passed" && !onRunStep ? <span className="max-[480px]:hidden">, {labels.simulatedNote}</span> : null}</span>
        </p>
        {editable && !loading && catalog.length > 0 && steps.length > 0 ? (
          <AddStepMenu
            catalog={catalog}
            labels={labels}
            disabled={loading}
            label={branch && activePath ? labels.addTo(activePath.label) : labels.addStep}
            onAdd={addStep}
          />
        ) : null}
      </footer>
      <span aria-live="polite" className="sr-only">{announcement}</span>
    </section>
  );
}
