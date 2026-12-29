import { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronDown } from "lucide-react";
import { pickTransition } from "../../lib/motion-tokens";
import { costOf, fmtCost, fmtInt, fmtMs, speedOf } from "./format";
import { ProviderMark, StatsCells, StatusPill } from "./parts";
import { Breakdown, ErrorRow } from "./panel";
import { useGenerationSimulation } from "./simulation";
import type { GenerationStatsProps, GenerationStatus } from "./types";

export function GenerationStats(props: GenerationStatsProps) {
  const {
    variant = "card", expanded, defaultExpanded = false,
    onExpandedChange, className,
  } = props;
  const selfPlaying = props.status === undefined;
  const [inView, setInView] = useState(true);
  const rootRef = useRef<HTMLDivElement>(null);
  const sim = useGenerationSimulation({ active: selfPlaying && inView });
  const reduced = useReducedMotion();
  const panelId = useId();

  const status: GenerationStatus = props.status ?? sim.frame.status;
  const model = props.model ?? sim.frame.model;
  const usage = props.usage ?? sim.frame.usage;
  const pricing = props.pricing ?? (selfPlaying ? sim.frame.pricing : undefined);
  const startedAt = props.startedAt ?? (selfPlaying ? sim.frame.startedAt : undefined);
  const error = props.error ?? (selfPlaying ? sim.frame.error : undefined);
  const onRetry = props.onRetry ?? (selfPlaying ? sim.retry : undefined);
  const note = props.note ?? (selfPlaying ? "Simulated usage and rates" : undefined);

  const [openState, setOpenState] = useState(defaultExpanded);
  const open = expanded ?? openState;
  const setOpen = (v: boolean) => {
    if (expanded === undefined) setOpenState(v);
    onExpandedChange?.(v);
  };
  useEffect(() => {
    if (selfPlaying && expanded === undefined) setOpenState(sim.cueOpen);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sim.cueOpen, selfPlaying]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([e]) => setInView(e?.isIntersecting ?? true),
      { threshold: 0.1 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const live = status === "waiting" || status === "streaming";
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!live || startedAt == null) return;
    let raf = 0;
    const tick = () => { setNow(Date.now()); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [live, startedAt]);
  const elapsed = startedAt != null ? Math.max(0, now - startedAt) : undefined;
  const ttft = usage.ttftMs ?? (status === "waiting" ? elapsed : undefined);
  const duration = usage.durationMs ?? (live ? elapsed : undefined);
  const speed = speedOf(usage, elapsed);
  const cost = costOf(usage, pricing);
  const output = usage.outputTokens ?? 0;

  const [samples, setSamples] = useState<number[]>([]);
  const speedRef = useRef(speed);
  speedRef.current = speed;
  useEffect(() => { setSamples([]); }, [model.name, startedAt]);
  useEffect(() => {
    if (status !== "streaming" || props.speedSamples) return;
    const id = setInterval(() => {
      const s = speedRef.current;
      if (s == null || !Number.isFinite(s)) return;
      setSamples((prev) => {
        const last = prev[prev.length - 1];
        const smoothed = last == null ? s : last + (s - last) * 0.45;
        const next = [...prev, smoothed];
        return next.length > 48
          ? next.filter((_, i) => i % 2 === 0 || i === next.length - 1)
          : next;
      });
    }, 160);
    return () => clearInterval(id);
  }, [status, props.speedSamples]);
  const sparkSamples = props.speedSamples ?? samples;

  const statusLabel =
    status === "waiting" ? "Waiting"
    : status === "streaming" ? "Streaming"
    : status === "done"
      ? `Done in ${fmtMs(usage.durationMs ?? duration ?? 0)}`
      : status === "stopped"
        ? `Stopped at ${fmtMs(usage.durationMs ?? duration ?? 0)}`
        : status === "error" ? "Failed"
        : "Idle";

  const announcement = useMemo(() => {
    if (status === "done") {
      return `${model.name} done in ${fmtMs(usage.durationMs ?? 0)}, ${fmtInt(output)} output tokens${
        speed != null ? ` at ${Math.round(speed)} tokens per second` : ""
      }${cost != null ? `, ${fmtCost(cost)}` : ""}`;
    }
    if (status === "error") return `${model.name} failed. ${error ?? ""}`;
    if (status === "stopped") {
      return `${model.name} stopped at ${fmtMs(usage.durationMs ?? 0)}`;
    }
    return "";
  }, [status, model.name, usage.durationMs, output, speed, cost, error]);

  const copyJson = JSON.stringify(
    {
      model: model.id ?? model.name, status,
      ttftMs: usage.ttftMs, durationMs: usage.durationMs,
      tokensPerSecond: speed != null ? Math.round(speed) : undefined,
      inputTokens: usage.inputTokens, cachedTokens: usage.cachedTokens,
      outputTokens: output, reasoningTokens: usage.reasoningTokens,
      costUsd: cost,
    },
    null, 2,
  );

  const detailsButton = (
    <button
      type="button"
      aria-expanded={open}
      aria-controls={panelId}
      aria-label={open ? "Hide details" : "Show details"}
      onClick={() => setOpen(!open)}
      className="inline-flex h-8 flex-none cursor-pointer items-center gap-2 rounded-[13px] ps-3 pe-2.5 text-[13px] font-medium text-secondary transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <span className="@max-[439px]:sr-only">Details</span>
      <ChevronDown
        size={16} strokeWidth={1.5} aria-hidden="true"
        className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}
      />
    </button>
  );

  const panel = (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          key="panel"
          id={panelId}
          initial={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
          animate={reduced ? { opacity: 1 } : { height: "auto", opacity: 1 }}
          exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
          transition={pickTransition(reduced, { duration: 0.26, ease: [0.32, 0.72, 0, 1] })}
          className="overflow-hidden"
        >
          <Breakdown
            model={model} usage={usage} pricing={pricing}
            ttftMs={usage.ttftMs ?? ttft}
            durationMs={usage.durationMs ?? (status === "done" ? duration : undefined)}
            note={note} copyJson={copyJson}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );

  const errorRow = status === "error" && error && (
    <ErrorRow error={error} onRetry={onRetry} />
  );

  if (variant === "inline") {
    const parts = [
      ttft != null ? `${fmtMs(ttft)} to first token` : null,
      speed != null ? `${Math.round(speed)} tok/s` : null,
      `${fmtInt(output)} tokens`,
      cost != null ? fmtCost(cost) : null,
    ].filter(Boolean);
    return (
      <div ref={rootRef} className={`@container text-[13px] text-foreground ${className ?? ""}`}>
        <div role="group" tabIndex={0} aria-label={`${model.name} stats`} className="rounded-[20px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <ProviderMark provider={model.provider} />
            <span className="font-medium"><bdi>{model.name}</bdi></span>
            <StatusPill status={status} label={statusLabel} />
            <span className="tabular-nums text-secondary">
              <bdi>{parts.join(" · ")}</bdi>
            </span>
            <span className="ms-auto">{detailsButton}</span>
          </div>
          {errorRow}
          {open && (
            <div className="mt-2 overflow-hidden rounded-[20px] border border-border bg-surface">
              {panel}
            </div>
          )}
          {!open && panel}
          <span role="status" className="sr-only">{announcement}</span>
        </div>
      </div>
    );
  }


  return (
    <div ref={rootRef} className={`@container ${className ?? ""}`}>
      <div
        role="group"
        tabIndex={0}
        aria-label={`${model.name} stats`}
        className="overflow-hidden rounded-[20px] border border-border bg-surface text-[13px] text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent @max-[439px]:border-transparent @max-[439px]:bg-transparent"
      >
        <div className="flex items-start gap-2.5 ps-[18px] pe-2 pt-2 @max-[439px]:ps-0 @max-[439px]:pe-0">
          <div className="flex min-h-10 min-w-0 flex-1 flex-wrap items-center gap-x-2.5 gap-y-1.5 py-1">
            <ProviderMark provider={model.provider} />
            <span className="min-w-0 truncate text-[13px] leading-5 font-medium">
              <bdi>{model.name}</bdi>
              <span className="sr-only"> stats</span>
            </span>
            <span className="@max-[439px]:basis-full">
              <StatusPill status={status} label={statusLabel} />
            </span>
          </div>
          {detailsButton}
        </div>
        <StatsCells ttft={ttft} speed={speed} output={output} cost={cost} samples={sparkSamples} formatMs={fmtMs} formatCost={fmtCost} formatInt={fmtInt} />
        {errorRow}
        {panel}
        <span role="status" className="sr-only">{announcement}</span>
      </div>
    </div>
  );
}
