import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, Clock, GitMerge, LoaderPinwheel, X } from "lucide-react";
import { ClaudeLogo, GeminiLogo, OpenAILogo } from "./brand-icons";
import { cn } from "./cn";
import { motionTokens, pickTransition } from "./motion";
import type { AgentModel, AgentTasksLabels } from "./types";

export function ModelMark({ provider, size = 12 }: { provider: AgentModel["provider"]; size?: number }) {
  if (provider === "anthropic") return <ClaudeLogo size={size} />;
  if (provider === "google") return <GeminiLogo size={size} />;
  return (
    <span className="inline-flex shrink-0 text-secondary">
      <OpenAILogo size={size} />
    </span>
  );
}

const pillBase =
  "inline-flex h-[22px] shrink-0 items-center gap-1 rounded-full border px-2 text-xs leading-4 font-medium whitespace-nowrap";

export function StatusPill({
  kind,
  label,
}: {
  kind: "ready" | "failed" | "merged" | "cancelled" | "queued";
  label: string;
}) {
  const styles = {
    ready:
      "border-[color-mix(in_oklab,var(--success)_30%,transparent)] bg-[color-mix(in_oklab,var(--success)_10%,var(--surface))] text-success",
    failed:
      "border-[color-mix(in_oklab,var(--danger)_30%,transparent)] bg-[color-mix(in_oklab,var(--danger)_10%,var(--surface))] text-danger",
    merged: "border-border bg-surface-muted text-secondary",
    cancelled: "border-border bg-surface-muted text-secondary",
    queued:
      "border-[color-mix(in_oklab,var(--accent)_28%,transparent)] bg-[color-mix(in_oklab,var(--accent)_9%,var(--surface))] text-accent",
  } as const;
  return (
    <span className={cn(pillBase, styles[kind])}>
      {kind === "ready" && <Check size={12} aria-hidden="true" />}
      {kind === "failed" && <X size={12} aria-hidden="true" />}
      {kind === "merged" && <GitMerge size={12} aria-hidden="true" />}
      {kind === "queued" && <Clock size={12} aria-hidden="true" />}
      {label}
    </span>
  );
}

/** The live step, shimmering while the agent works. */
export function LiveStep({ text, label }: { text: string; label: string }) {
  const reduced = useReducedMotion();
  return (
    <span
      className={cn(
        pillBase,
        "max-w-full border-[color-mix(in_oklab,var(--accent)_28%,transparent)] @max-[560px]:h-auto @max-[560px]:min-h-[22px] @max-[560px]:flex-1 @max-[560px]:rounded-2xl @max-[560px]:py-1",
        "bg-[color-mix(in_oklab,var(--accent)_9%,var(--surface))] text-accent",
      )}
    >
      <LoaderPinwheel size={13} aria-hidden="true" className={cn("shrink-0", !reduced && "animate-spin")} />
      <span className="sr-only">{label}: </span>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={text}
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 3 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, transition: { duration: 0.1 } }}
          transition={pickTransition(reduced, { duration: 0.16, ease: motionTokens.ease.enter })}
          className="min-w-0 truncate @max-[560px]:overflow-visible @max-[560px]:whitespace-normal"
        >
          <bdi dir="ltr">{text}</bdi>
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export function DiffStat({
  added,
  removed,
  fileCount,
  labels,
}: {
  added: number;
  removed: number;
  fileCount: number;
  labels: AgentTasksLabels;
}) {
  const total = added + removed;
  const green = total === 0 ? 0 : Math.round((added / total) * 100);
  return (
    <span className="inline-flex shrink-0 items-center gap-2 text-xs leading-4 whitespace-nowrap">
      <span className="sr-only">
        {labels.linesAdded(added)}, {labels.linesRemoved(removed)},{" "}
        {labels.filesChanged(fileCount)}
      </span>
      <span aria-hidden="true" className="inline-flex items-center gap-2">
        <bdi dir="ltr" className="font-medium text-success tabular-nums">
          +{added}
        </bdi>
        <bdi dir="ltr" className="font-medium text-danger tabular-nums">
          −{removed}
        </bdi>
        <span className="relative h-[5px] w-7 overflow-hidden rounded-full bg-danger">
          <span
            className="absolute inset-y-0 start-0 rounded-full bg-success"
            style={{ width: `${green}%` }}
          />
        </span>
        <span className="text-muted">
          <bdi dir="ltr">{labels.files(fileCount)}</bdi>
        </span>
      </span>
    </span>
  );
}

