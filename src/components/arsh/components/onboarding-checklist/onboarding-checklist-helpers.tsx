"use client";

import type { ReactNode } from "react";
import { AnimatePresence, motion, useIsPresent } from "motion/react";
import type { Transition } from "motion/react";
import { ArrowRight } from "lucide-react";
import { motionTokens } from "./motion";
import styles from "./onboarding-checklist.classes";
import type { OnboardingStep } from "./onboarding-checklist";

type State = { done: string[]; settled: string[]; expanded: string | null; pending: string[]; errors: Record<string, string>; groupOpen: boolean; hidden: boolean; message: string };
type Action =
  | { type: "check" | "uncheck" | "settle" | "expand" | "start"; id: string; steps: OnboardingStep[] }
  | { type: "fail"; id: string; message: string }
  | { type: "group" | "hide" };
interface StepItemProps { step: OnboardingStep; baseId: string; done: boolean; expanded: boolean; pending: boolean; error?: string; reduced: boolean; onToggle: () => void; onExpand: () => void; onRun: () => void }

export const enter = [...motionTokens.ease.enter] as [number, number, number, number];

export const standard = [...motionTokens.ease.standard] as [number, number, number, number];

export const ordered = (ids: string[], steps: OnboardingStep[]) => steps.map(step => step.id).filter(id => ids.includes(id));

export const without = (ids: string[], id: string) => ids.filter(item => item !== id);

export const omit = (errors: Record<string, string>, id: string) => Object.fromEntries(Object.entries(errors).filter(([key]) => key !== id));

export const titleOf = (steps: OnboardingStep[], id: string) => steps.find(step => step.id === id)?.title ?? "Step";

export function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "check": {
      if (state.done.includes(action.id)) return state;
      const done = ordered([...state.done, action.id], action.steps);
      const total = action.steps.length;
      return { ...state, done, pending: without(state.pending, action.id), errors: omit(state.errors, action.id), message: done.length === total ? `All ${total} steps done.` : `${titleOf(action.steps, action.id)} done. ${done.length} of ${total} complete.` };
    }
    case "uncheck": {
      if (!state.done.includes(action.id)) return state;
      const done = without(state.done, action.id);
      return { ...state, done, settled: without(state.settled, action.id), expanded: state.expanded ?? action.id, message: `${titleOf(action.steps, action.id)} marked as not done. ${done.length} of ${action.steps.length} complete.` };
    }
    case "settle": {
      if (!state.done.includes(action.id) || state.settled.includes(action.id)) return state;
      let expanded = state.expanded;
      // The step that just finished hands the open panel to the next unfinished step, wrapping to the top.
      if (expanded === action.id) {
        const order = action.steps.map(step => step.id), start = order.indexOf(action.id);
        expanded = order.map((_, offset) => order[(start + offset + 1) % order.length]!).find(id => !state.done.includes(id)) ?? null;
      }
      return { ...state, settled: ordered([...state.settled, action.id], action.steps), expanded };
    }
    case "expand": return { ...state, expanded: state.expanded === action.id ? null : action.id };
    case "start": return { ...state, pending: [...without(state.pending, action.id), action.id], errors: omit(state.errors, action.id) };
    case "fail": return { ...state, pending: without(state.pending, action.id), errors: { ...state.errors, [action.id]: action.message }, message: action.message };
    case "group": return { ...state, groupOpen: !state.groupOpen };
    case "hide": return { ...state, hidden: !state.hidden };
  }
}

/** Rows open and close their height on a spring that never overshoots; closing is a little quicker than opening. */
export const collapse = (reduced: boolean) => ({
  initial: { height: 0, opacity: 0 },
  animate: { height: "auto", opacity: 1, transition: reduced ? { height: { duration: 0 }, opacity: { duration: motionTokens.duration.fast } } : { height: motionTokens.spring.smooth, opacity: { duration: motionTokens.duration.standard, ease: enter, delay: .04 } } },
  exit: { height: 0, opacity: 0, transition: reduced ? { duration: 0 } : { height: motionTokens.spring.smooth, opacity: { duration: motionTokens.duration.fast, ease: standard } } },
});

export const iconSwap = (reduced: boolean) => reduced
  ? { initial: { opacity: 0 }, animate: { opacity: 1, transition: { duration: motionTokens.duration.fast } }, exit: { opacity: 0, transition: { duration: motionTokens.duration.instant } } }
  : { initial: { opacity: 0, scale: .6, filter: `blur(${motionTokens.blur.subtle}px)` }, animate: { opacity: 1, scale: 1, filter: "blur(0px)", transition: { scale: motionTokens.spring.snappy, opacity: { duration: motionTokens.duration.fast, ease: enter }, filter: { duration: motionTokens.duration.fast, ease: enter } } }, exit: { opacity: 0, scale: .6, filter: `blur(${motionTokens.blur.subtle}px)`, transition: { duration: motionTokens.duration.instant, ease: standard } } };

/** The arc fills on a spring as steps are checked; once every step is done a tick draws in its center. */
export function ProgressRing({ done, total, reduced }: { done: number; total: number; reduced: boolean }) {
  const ratio = total ? done / total : 0;
  const complete = total > 0 && done === total;
  return <span className={styles.ring} role="progressbar" aria-label="Setup progress" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done} aria-valuetext={`${done} of ${total} steps done`}>
    <svg className={styles.ringArc} viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <circle className={styles.ringTrack} cx="20" cy="20" r="17" strokeWidth={3} />
      <g transform="rotate(-90 20 20)"><motion.circle className={styles.ringFill} cx="20" cy="20" r="17" strokeWidth={3} strokeLinecap="round" initial={false} animate={{ pathLength: ratio, opacity: ratio > 0 ? 1 : 0 }} transition={reduced ? { duration: 0 } : { pathLength: motionTokens.spring.morph, opacity: { duration: motionTokens.duration.instant } }} /></g>
    </svg>
    <AnimatePresence initial={false}>
      {complete ? <motion.svg key="tick" className={styles.ringTick} viewBox="0 0 40 40" fill="none" aria-hidden="true" {...iconSwap(reduced)}>
        <motion.path d="M13.5 20.5 18 25l8.5-9.5" stroke="currentColor" strokeWidth={2.25} strokeLinecap="round" strokeLinejoin="round" initial={reduced ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: motionTokens.duration.standard, ease: enter, delay: .12 }} />
      </motion.svg> : null}
    </AnimatePresence>
  </span>;
}

/** The fill grows from the center while the tick draws from its short stroke; unchecking retracts both quickly. */
export function CheckButton({ checked, labelledBy, onToggle, reduced }: { checked: boolean; labelledBy: string; onToggle: () => void; reduced: boolean }) {
  const quick: Transition = { duration: motionTokens.duration.fast, ease: standard };
  return <button type="button" role="checkbox" aria-checked={checked} aria-labelledby={labelledBy} className={styles.check} data-check="" onClick={onToggle}>
    <span className={styles.checkVisual} aria-hidden="true">
      <motion.span className={styles.checkFill} initial={false} animate={{ scale: checked ? 1 : .6, opacity: checked ? 1 : 0 }} transition={reduced ? { duration: 0 } : { scale: motionTokens.spring.snappy, opacity: { duration: checked ? motionTokens.duration.instant : motionTokens.duration.fast } }} />
      <svg className={styles.checkMark} viewBox="0 0 22 22" fill="none">
        <motion.path d="M6.75 11.25 9.75 14.25 15.25 8.25" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" initial={false} animate={{ pathLength: checked ? 1 : 0, opacity: checked ? 1 : 0 }} transition={reduced ? { duration: 0 } : checked ? { pathLength: { duration: motionTokens.duration.standard, ease: enter, delay: .05 }, opacity: { duration: .05, delay: .05 } } : { pathLength: quick, opacity: quick }} />
      </svg>
    </span>
  </button>;
}

export function ActionIcon({ state, reduced }: { state: "idle" | "pending" | "done"; reduced: boolean }) {
  const icon: ReactNode = state === "pending" ? <span className={styles.spinner} /> : state === "done"
    ? <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><motion.path d="M5 12.5l4.5 4.5L19 7.5" initial={reduced ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: motionTokens.duration.standard, ease: enter, delay: .05 }} /></svg>
    : <ArrowRight size={16} strokeWidth={1.75} />;
  return <span className={styles.actionIcon} aria-hidden="true">
    <AnimatePresence initial={false}><motion.span key={state} className={styles.actionGlyph} {...iconSwap(reduced)}>{icon}</motion.span></AnimatePresence>
  </span>;
}

export function StepItem({ step, baseId, done, expanded, pending, error, reduced, onToggle, onExpand, onRun }: StepItemProps) {
  const present = useIsPresent();
  const titleId = `${baseId}-${step.id}-title`, panelId = `${baseId}-${step.id}-panel`;
  const actionState = done ? "done" : pending ? "pending" : "idle";
  // A leaving step is inert, so neither Tab nor the arrow keys land on it while it folds away.
  return <motion.li className={styles.step} data-step={step.id} data-done={done || undefined} data-current={expanded || undefined} data-leaving={present ? undefined : ""} inert={!present} {...collapse(reduced)}>
    <div className={styles.stepInner}>
      <CheckButton checked={done} labelledBy={titleId} onToggle={onToggle} reduced={reduced} />
      <div className={styles.stepMain}>
        <button type="button" className={styles.stepTitle} data-title="" aria-expanded={expanded} aria-controls={panelId} onClick={onExpand}><span id={titleId} className={styles.titleText}>{step.title}</span></button>
        <AnimatePresence initial={false}>
          {expanded ? <motion.div key="panel" id={panelId} role="region" aria-labelledby={titleId} className={styles.panel} {...collapse(reduced)}>
            <div className={styles.panelInner}>
              {step.description ? <p className={styles.description}>{step.description}</p> : null}
              <AnimatePresence initial={false}>
                {error ? <motion.div key="error" className={styles.errorSlot} {...collapse(reduced)}><p className={styles.error} role="alert">{error}</p></motion.div> : null}
              </AnimatePresence>
              {step.actionLabel ? <button type="button" className={styles.action} data-primary="" data-state={actionState} aria-disabled={actionState !== "idle" || undefined} aria-busy={pending || undefined} onClick={onRun}>
                {step.actionLabel}<ActionIcon state={actionState} reduced={reduced} />
              </button> : null}
            </div>
          </motion.div> : null}
        </AnimatePresence>
      </div>
    </div>
  </motion.li>;
}
