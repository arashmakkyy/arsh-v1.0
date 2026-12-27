"use client";

import type { ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  BookOpen,
  CircleDot,
  FilePlus2,
  Gauge,
  PencilLine,
  Search,
  Sparkles,
  Terminal,
} from "lucide-react";
import { planFade } from "./agent-plan-motion";
import { substepKind } from "./helpers";
import type { AgentPlanModel, AgentPlanStepState } from "./types";

const enterEase = [0.16, 1, 0.3, 1] as [number, number, number, number];

/** A 16px starburst mark used when the host does not pass its own model mark. */
export function ClaudeBrandMark({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className="shrink-0 text-tone-amber"
    >
      <g stroke="currentColor" strokeWidth="1.45" strokeLinecap="round">
        <path d="M8 1.3v13.4" />
        <path d="M1.9 4.6l12.2 6.8" />
        <path d="M14.1 4.6 1.9 11.4" />
        <path d="M4.1 2.2 11.9 13.8" />
        <path d="M11.9 2.2 4.1 13.8" />
        <path d="M1.2 8h13.6" />
      </g>
    </svg>
  );
}

export function ModelMark({ model, size = 16 }: { model: AgentPlanModel; size?: number }) {
  return (
    <span
      className="grid size-4 shrink-0 place-items-center [&_img]:size-4 [&_svg]:size-4"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      {model.mark ?? <ClaudeBrandMark size={size} />}
    </span>
  );
}

export function SubstepIcon({ line }: { line: string }) {
  const kind = substepKind(line);
  const common = { size: 13, strokeWidth: 1.75, "aria-hidden": true } as const;
  switch (kind) {
    case "read":
      return <BookOpen {...common} />;
    case "edited":
      return <PencilLine {...common} />;
    case "created":
      return <FilePlus2 {...common} />;
    case "searched":
      return <Search {...common} />;
    case "found":
      return <Sparkles {...common} />;
    case "ran":
      return <Terminal {...common} />;
    case "measured":
      return <Gauge {...common} />;
    default:
      return <CircleDot {...common} />;
  }
}

function SpinningArc({ reduced }: { reduced: boolean }) {
  return (
    <motion.svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      className="text-accent"
      animate={reduced ? undefined : { rotate: 360 }}
      transition={reduced ? undefined : { repeat: Infinity, ease: "linear", duration: 0.86 }}
    >
      <circle cx="10" cy="10" r="6.5" stroke="currentColor" strokeOpacity="0.18" strokeWidth="1.8" />
      <path
        d="M10 3.5a6.5 6.5 0 0 1 6.5 6.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </motion.svg>
  );
}

function PauseGlyph() {
  return (
    <span className="flex items-center gap-[3px] text-muted">
      <span className="h-3 w-[3px] rounded-full bg-current" />
      <span className="h-3 w-[3px] rounded-full bg-current" />
    </span>
  );
}

function DoneGlyph({ reduced }: { reduced: boolean }) {
  return (
    <motion.span
      className="grid size-5 place-items-center rounded-full bg-accent text-accent-foreground"
      initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.65 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={reduced ? planFade : { ...planFade, scale: { type: "spring", stiffness: 520, damping: 36 } }}
    >
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
        <motion.path
          d="M2.6 6.2 5 8.5l4.4-5"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={reduced ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.22, ease: enterEase }}
        />
      </svg>
    </motion.span>
  );
}

function FailedGlyph() {
  return (
    <motion.span
      className="grid size-5 place-items-center rounded-full border border-danger/25 bg-danger/10 text-danger"
      initial={{ opacity: 0, scale: 0.7 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={planFade}
    >
      <span className="text-[11px] font-semibold leading-none">!</span>
    </motion.span>
  );
}

function StateShape({
  state,
  paused,
  reduced,
}: {
  state: AgentPlanStepState;
  paused: boolean;
  reduced: boolean;
}): ReactNode {
  switch (state) {
    case "active":
      return paused ? <PauseGlyph /> : <SpinningArc reduced={reduced} />;
    case "done":
      return <DoneGlyph reduced={reduced} />;
    case "failed":
      return <FailedGlyph />;
    case "skipped":
      return <span className="size-4 rounded-full border border-dashed border-border-strong" />;
    default:
      return <span className="size-4 rounded-full border-[1.5px] border-border-strong" />;
  }
}

/** The lead column shape for a step. Every state has a distinct silhouette, not just a color. */
export function StepStatus({
  state,
  paused,
  reduced,
}: {
  state: AgentPlanStepState;
  paused: boolean;
  reduced: boolean;
}) {
  const key = state === "active" && paused ? "paused" : state;
  return (
    <span className="mt-0.5 grid size-8 place-items-center" aria-hidden="true">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={key}
          className="grid size-5 place-items-center"
          initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.75 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={reduced ? planFade : planFade}
        >
          <StateShape state={state} paused={paused} reduced={reduced} />
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
