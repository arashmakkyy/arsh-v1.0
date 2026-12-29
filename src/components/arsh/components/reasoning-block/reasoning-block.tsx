import { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AlertCircle, ChevronDown } from "lucide-react";
import { pickTransition } from "../../lib/motion-tokens";
import { formatDuration, parseReasoning } from "./parse";
import { ACCENT, ClaudeMark, LivePreview, ShimmerLabel, StepsPanel } from "./parts";
import { useSimulation } from "./simulation";
import type { ReasoningBlockProps, ReasoningLabels } from "./types";

const DEFAULT_LABELS: Required<ReasoningLabels> = {
  thinking: "Thinking",
  thoughtProcess: "Thought process",
  interrupted: "Interrupted",
  stopped: "Stopped",
  done: "Done",
  stop: "Stop",
  retry: "Retry",
  copy: "Copy reasoning",
  copied: "Copied",
};

export function ReasoningBlock(props: ReasoningBlockProps) {
  const { variant = "card", defaultOpen = false, onOpenChange, className = "" } = props;
  const labels = { ...DEFAULT_LABELS, ...props.labels };
  const reduced = useReducedMotion();
  const panelId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [tabHidden, setTabHidden] = useState(false);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(([e]) => setVisible(e?.isIntersecting ?? false), {
      threshold: 0.05,
    });
    observer.observe(el);
    const onVisibility = () => setTabHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);
  const paused = !visible || tabHidden;

  const simulated = props.reasoning === undefined && props.status === undefined;
  const sim = useSimulation(simulated, paused);

  const status = simulated ? sim.status : (props.status ?? "done");
  const steps = useMemo(
    () => parseReasoning(simulated ? sim.reasoning : props.reasoning),
    [simulated, sim.reasoning, props.reasoning],
  );
  const modelName = props.model?.name ?? (simulated ? sim.modelName : "Claude Opus 5.5");
  const mark = props.model?.mark ?? <ClaudeMark title={modelName} />;

  const [ownOpen, setOwnOpen] = useState(defaultOpen);
  const open = props.open ?? (simulated ? sim.open : ownOpen);
  const setOpen = (next: boolean) => {
    if (props.open === undefined) {
      if (simulated) sim.setOpen(next);
      else setOwnOpen(next);
    }
    onOpenChange?.(next);
  };

  const [measured, setMeasured] = useState<number | undefined>(undefined);
  const startedAt = useRef<number | null>(null);
  useEffect(() => {
    if (status !== "thinking") {
      startedAt.current = null;
      return;
    }
    if (startedAt.current === null) {
      startedAt.current = Date.now();
      setMeasured(0);
    }
    const tick = setInterval(() => {
      if (startedAt.current !== null)
        setMeasured(Math.floor((Date.now() - startedAt.current) / 1000));
    }, 250);
    return () => clearInterval(tick);
  }, [status]);
  const seconds = props.seconds ?? measured;

  const label =
    status === "thinking"
      ? labels.thinking
      : status === "done"
        ? seconds !== undefined
          ? `Thought for ${formatDuration(seconds)}`
          : labels.thoughtProcess
        : status === "stopped"
          ? seconds !== undefined
            ? `Stopped after ${formatDuration(seconds)}`
            : labels.stopped
          : labels.interrupted;

  const announcement =
    (status === "thinking"
      ? `${modelName} is thinking.`
      : status === "done"
        ? seconds !== undefined ? `Thought for ${seconds} seconds.` : "Thought process complete."
        : status === "stopped" ? "Stopped thinking." : "Thinking interrupted") +
    (simulated ? " Simulated, nothing was sent to a model." : "");

  const lastStep = [...steps].reverse().find((step) => step.text);
  const liveText = lastStep ? lastStep.text.split("\n\n").pop() ?? "" : "";
  const showLive = status === "thinking" && !open;
  const plain = variant === "plain";
  const heightTransition = pickTransition(reduced, {
    type: "spring", duration: 0.26, bounce: 0,
  });

  return (
    <div
      ref={rootRef}
      role="group"
      aria-label={`${modelName} reasoning`}
      className={
        "w-full font-sans text-[13px] leading-5 text-foreground " +
        (plain ? "" : "rounded-[14px] border border-border bg-surface ") +
        className
      }
    >
      <div className="relative pb-3">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          aria-label={label}
          onClick={() => setOpen(!open)}
          className={
            "absolute inset-0 cursor-pointer focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none " +
            (plain ? "rounded-[8px]" : "rounded-t-[13px] rounded-b-[8px]")
          }
        />
        <div
          className={
            "pointer-events-none relative flex h-8 items-start gap-[10px] pt-3 " +
            (plain ? "" : "px-4")
          }
        >
          <span className="grid h-5 w-5 shrink-0 place-items-center">{mark}</span>
          <span className="flex h-5 min-w-0 flex-1 items-center gap-1.5 overflow-hidden whitespace-nowrap">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={status === "thinking" ? "thinking" : label}
                className="flex items-center gap-1.5"
                initial={reduced ? false : { opacity: 0, y: 2 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, transition: { duration: 0.1 } }}
                transition={{ duration: 0.16 }}
              >
                {status === "error" && (
                  <AlertCircle size={16} className="shrink-0 text-danger" aria-hidden="true" />
                )}
                {status === "thinking" ? (
                  <>
                    <ShimmerLabel text={labels.thinking} paused={paused} />
                    <span className="min-w-[27px] text-muted tabular-nums">
                      {formatDuration(seconds ?? 0)}
                    </span>
                  </>
                ) : (
                  <span
                    className={
                      "truncate " + (status === "error" ? "text-foreground" : "text-secondary")
                    }
                  >
                    <bdi>{label}</bdi>
                  </span>
                )}
              </motion.span>
            </AnimatePresence>
          </span>
          <span className="pointer-events-auto flex h-5 shrink-0 items-center">
            {status === "thinking" && (simulated || props.onStop) && (
              <button
                type="button"
                onClick={() => (simulated ? sim.stop() : props.onStop?.())}
                className="flex h-7 cursor-pointer items-center gap-[7px] rounded-[13px] px-[11px] text-xs leading-[17.4px] font-medium text-secondary transition-colors duration-150 hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
              >
                <span aria-hidden="true" className="size-2 shrink-0 rounded-[2px] bg-current" />
                {labels.stop}
              </button>
            )}
            {status === "error" && props.onRetry && (
              <button
                type="button"
                onClick={props.onRetry}
                className="flex h-7 cursor-pointer items-center rounded-[13px] border border-border bg-surface px-2.5 text-xs leading-[17.4px] font-medium text-foreground transition-colors duration-150 hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
              >
                {labels.retry}
              </button>
            )}
          </span>
          <ChevronDown
            size={16}
            aria-hidden="true"
            className={
              "mt-0.5 shrink-0 transition-transform duration-[260ms] " +
              (open ? "rotate-180" : "")
            }
            style={{ color: open ? ACCENT : "var(--text-muted)" }}
          />
        </div>
        <AnimatePresence initial={false}>
          {showLive && (
            <motion.div
              key="live"
              className="pointer-events-none relative overflow-hidden"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={heightTransition}
            >
              <LivePreview text={liveText} stepIndex={steps.length - 1} plain={plain} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="panel"
            id={panelId}
            aria-busy={status === "thinking"}
            className="overflow-hidden"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={heightTransition}
          >
            <StepsPanel
              steps={steps}
              status={status}
              error={props.error}
              labels={labels}
              plain={plain}
            />
          </motion.div>
        )}
      </AnimatePresence>
      <span aria-live="polite" className="sr-only">{announcement}</span>
    </div>
  );
}
