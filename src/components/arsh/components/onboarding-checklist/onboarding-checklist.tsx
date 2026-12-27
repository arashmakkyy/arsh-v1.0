"use client";

import { useEffect, useId, useReducer, useRef, useState, useSyncExternalStore } from "react";
import type { KeyboardEvent } from "react";
import { AnimatePresence, motion, useIsPresent, useReducedMotion } from "motion/react";
import type { Transition, Variants } from "motion/react";
import { ChevronUp } from "lucide-react";
import { motionTokens } from "./motion";
import styles from "./onboarding-checklist.classes";
import { cn } from "./cn";
import { CheckButton, ProgressRing, StepItem, collapse, enter, ordered, reducer, standard } from "./onboarding-checklist-helpers";

export interface OnboardingStep {
  id: string;
  title: string;
  description?: string;
  /** Label of the button that does the step. Without it, the step is checked off by hand. */
  actionLabel?: string;
  /** Runs the step. Resolve to check it off; throw an Error to keep it open and show the error's message. */
  onAction?: () => void | Promise<void>;
}

/**
 * A getting started checklist for a new account or workspace. The ring and count follow every check, finished steps
 * strike through and fold into a completed row that opens again, and the next step opens and takes focus.
 * Use it for a short, one time setup of three to eight steps; use a step form when the order is strict.
 */
export interface OnboardingChecklistProps {
  title: string;
  /** Title once every step is done. */
  doneTitle?: string;
  steps: OnboardingStep[];
  defaultCompleted?: string[];
  onCompletedChange?: (completed: string[]) => void;
  defaultHidden?: boolean;
  onHiddenChange?: (hidden: boolean) => void;
  className?: string;
}

type State = { done: string[]; settled: string[]; expanded: string | null; pending: string[]; errors: Record<string, string>; groupOpen: boolean; hidden: boolean; message: string };

/** How long a checked step stays in place, struck through, before it folds into the completed row. */
const SETTLE_MS = 720;

const subscribe = () => () => {};

/** False on the server and during hydration, so reduced motion never changes the first client render. */
const useHydrated = () => useSyncExternalStore(subscribe, () => true, () => false);

function init({ steps, completed, hidden }: { steps: OnboardingStep[]; completed: string[]; hidden: boolean }): State {
  const done = ordered(completed, steps);
  return { done, settled: done, expanded: steps.find(step => !done.includes(step.id))?.id ?? null, pending: [], errors: {}, groupOpen: false, hidden, message: "" };
}

const rise: Variants = {
  enter: (direction: number) => ({ opacity: 0, y: `${.3 * direction}em`, filter: `blur(${motionTokens.blur.soft}px)` }),
  center: { opacity: 1, y: "0em", filter: "blur(0px)", transition: { duration: motionTokens.duration.standard, ease: enter } },
  exit: (direction: number) => ({ opacity: 0, y: `${-.3 * direction}em`, filter: `blur(${motionTokens.blur.subtle}px)`, transition: { duration: motionTokens.duration.fast, ease: standard } }),
};

const fade: Variants = { enter: { opacity: 0 }, center: { opacity: 1, transition: { duration: motionTokens.duration.fast } }, exit: { opacity: 0, transition: { duration: motionTokens.duration.instant } } };

const roll: Variants = {
  enter: (direction: number) => ({ opacity: 0, y: `${.45 * direction}em`, filter: `blur(${motionTokens.blur.subtle}px)` }),
  center: { opacity: 1, y: "0em", filter: "blur(0px)", transition: { y: motionTokens.spring.snappy, opacity: { duration: motionTokens.duration.fast }, filter: { duration: motionTokens.duration.fast } } },
  exit: (direction: number) => ({ opacity: 0, y: `${-.45 * direction}em`, filter: `blur(${motionTokens.blur.subtle}px)`, transition: { duration: motionTokens.duration.fast, ease: standard } }),
};

/** Every label the slot can show sits invisibly underneath, so a swap never changes the slot's size. */
function SwapText({ text, options, reduced }: { text: string; options: string[]; reduced: boolean }) {
  return <span className={styles.swap} aria-hidden="true">
    {options.map(option => <span key={option} className={styles.swapSizer}>{option}</span>)}
    <AnimatePresence mode="popLayout" initial={false} custom={1}>
      <motion.span key={text} className={styles.swapText} custom={1} variants={reduced ? fade : rise} initial="enter" animate="center" exit="exit">{text}</motion.span>
    </AnimatePresence>
  </span>;
}

/** Digits turn in the direction the count moved, one column per place value. */
function RollingNumber({ value, reduced }: { value: number; reduced: boolean }) {
  const [track, setTrack] = useState({ value, direction: 1 });
  if (track.value !== value) setTrack({ value, direction: value > track.value ? 1 : -1 });
  const digits = String(value).split("");
  return <span className={styles.number} aria-hidden="true">
    <AnimatePresence initial={false} custom={track.direction}>
      {digits.map((digit, index) => <motion.span key={digits.length - 1 - index} className={styles.place} initial={{ width: 0, opacity: 0 }} animate={{ width: "auto", opacity: 1 }} exit={{ width: 0, opacity: 0 }} transition={reduced ? { duration: 0 } : { width: motionTokens.spring.morph, opacity: { duration: motionTokens.duration.fast } }}>
        <AnimatePresence mode="popLayout" initial={false} custom={track.direction}>
          <motion.span key={digit} className={styles.digit} custom={track.direction} variants={reduced ? fade : roll} initial="enter" animate="center" exit="exit">{digit}</motion.span>
        </AnimatePresence>
      </motion.span>)}
    </AnimatePresence>
  </span>;
}

function CompletedItem({ step, baseId, reduced, onToggle }: { step: OnboardingStep; baseId: string; reduced: boolean; onToggle: () => void }) {
  const present = useIsPresent();
  const titleId = `${baseId}-${step.id}-done`;
  return <motion.li className={styles.step} data-completed-step={step.id} data-done="" inert={!present} {...collapse(reduced)}>
    <div className={styles.stepInner}>
      <CheckButton checked labelledBy={titleId} onToggle={onToggle} reduced={reduced} />
      <span className={styles.completedTitle}><span id={titleId} className={styles.titleText}>{step.title}</span></span>
    </div>
  </motion.li>;
}

export function OnboardingChecklist({ title, doneTitle = "You’re all set", steps, defaultCompleted = [], onCompletedChange, defaultHidden = false, onHiddenChange, className }: OnboardingChecklistProps) {
  const baseId = useId();
  const hydrated = useHydrated();
  const prefersReduced = useReducedMotion();
  const reduced = hydrated && !!prefersReduced;
  const [state, dispatch] = useReducer(reducer, { steps, completed: defaultCompleted, hidden: defaultHidden }, init);
  const root = useRef<HTMLElement>(null);
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());
  const focusRequest = useRef<"next" | { id: string } | null>(null);
  const reportCompleted = useRef(onCompletedChange);
  const reported = useRef(state.done);

  useEffect(() => { reportCompleted.current = onCompletedChange; });
  useEffect(() => {
    if (reported.current === state.done) return;
    reported.current = state.done;
    reportCompleted.current?.(state.done);
  }, [state.done]);
  useEffect(() => { const pending = timers.current; return () => pending.forEach(clearTimeout); }, []);
  // Focus moves after the commit that mounts its target: the next step's action, or the step reopened from the completed row.
  useEffect(() => {
    const request = focusRequest.current, node = root.current;
    if (!request || !node) return;
    focusRequest.current = null;
    let target: HTMLElement | null = null;
    if (request === "next") {
      const next = state.expanded ? node.querySelector<HTMLElement>(`[data-step="${state.expanded}"]:not([data-leaving])`) : null;
      target = next?.querySelector<HTMLElement>("[data-primary]") ?? next?.querySelector<HTMLElement>("[data-title]") ?? node.querySelector<HTMLElement>("[data-group-toggle]");
    } else target = node.querySelector<HTMLElement>(`[data-step="${request.id}"]:not([data-leaving]) [data-check]`);
    target?.focus({ preventScroll: true });
  });

  function check(id: string) {
    dispatch({ type: "check", id, steps });
    if (timers.current.has(id)) return;
    timers.current.set(id, setTimeout(() => {
      timers.current.delete(id);
      if (root.current?.querySelector(`[data-step="${id}"]`)?.contains(document.activeElement)) focusRequest.current = "next";
      dispatch({ type: "settle", id, steps });
    }, SETTLE_MS));
  }

  function uncheck(id: string, fromGroup: boolean) {
    clearTimeout(timers.current.get(id));
    timers.current.delete(id);
    if (fromGroup) focusRequest.current = { id };
    dispatch({ type: "uncheck", id, steps });
  }

  async function run(step: OnboardingStep) {
    if (!step.onAction || state.pending.includes(step.id) || state.done.includes(step.id)) return;
    dispatch({ type: "start", id: step.id, steps });
    try {
      await step.onAction();
      check(step.id);
    } catch (error) {
      dispatch({ type: "fail", id: step.id, message: error instanceof Error && error.message ? error.message : "That didn’t work. Try again." });
    }
  }

  function toggleHidden() {
    dispatch({ type: "hide" });
    onHiddenChange?.(!state.hidden);
  }

  /** Up and Down walk the step titles, Home and End jump to the first and last. */
  function navigate(event: KeyboardEvent<HTMLUListElement>) {
    const target = event.target as HTMLElement;
    if (!target.matches("[data-title]") || !["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    const titles = Array.from(event.currentTarget.querySelectorAll<HTMLElement>("li:not([data-leaving]) [data-title]"));
    const index = titles.indexOf(target);
    const next = event.key === "Home" ? 0 : event.key === "End" ? titles.length - 1 : (index + (event.key === "ArrowDown" ? 1 : -1) + titles.length) % titles.length;
    event.preventDefault();
    titles[next]?.focus();
  }

  const total = steps.length, doneCount = state.done.length, allDone = total > 0 && doneCount === total;
  const open = steps.filter(step => !state.settled.includes(step.id));
  const completed = steps.filter(step => state.settled.includes(step.id));
  const titleId = `${baseId}-title`, bodyId = `${baseId}-body`, groupId = `${baseId}-completed`;
  const bodyTransition: Transition = reduced ? { duration: 0 } : state.hidden
    ? { height: motionTokens.spring.smooth, opacity: { duration: motionTokens.duration.fast, ease: standard } }
    : { height: motionTokens.spring.smooth, opacity: { duration: motionTokens.duration.standard, ease: enter, delay: .05 } };

  return <section ref={root} className={cn(styles.card, className)} aria-labelledby={titleId} data-complete={allDone || undefined} data-hidden={state.hidden || undefined}>
    <div className={styles.header}>
      <ProgressRing done={doneCount} total={total} reduced={reduced} />
      <div className={styles.heading}>
        <h3 id={titleId} className={styles.title}><span className={styles.srOnly}>{allDone ? doneTitle : title}</span><SwapText text={allDone ? doneTitle : title} options={[title, doneTitle]} reduced={reduced} /></h3>
        <p className={styles.count}><span className={styles.srOnly}>{doneCount} of {total} done</span><span className={styles.countVisual} aria-hidden="true"><RollingNumber value={doneCount} reduced={reduced} />&nbsp;of {total} done</span></p>
      </div>
      <button type="button" className={styles.hide} aria-expanded={!state.hidden} aria-controls={bodyId} onClick={toggleHidden}>
        <span className={styles.hideLabel}><SwapText text={state.hidden ? "Show" : "Hide"} options={["Hide", "Show"]} reduced={reduced} /></span>
        <span className={styles.srOnly}>{state.hidden ? "Show" : "Hide"} checklist</span>
        <motion.span className={styles.chevron} aria-hidden="true" initial={false} animate={{ rotate: state.hidden ? 180 : 0 }} transition={reduced ? { duration: 0 } : motionTokens.spring.snappy}><ChevronUp size={16} strokeWidth={1.75} /></motion.span>
      </button>
    </div>
    <motion.div id={bodyId} className={styles.body} initial={false} animate={state.hidden ? { height: 0, opacity: 0 } : { height: "auto", opacity: 1 }} transition={bodyTransition} inert={state.hidden}>
      <div className={styles.bodyInner}>
        <ul className={styles.list} aria-label="Steps to do" aria-hidden={open.length ? undefined : true} onKeyDown={navigate}>
          <AnimatePresence initial={false}>
            {open.map(step => <StepItem key={step.id} step={step} baseId={baseId} done={state.done.includes(step.id)} expanded={state.expanded === step.id} pending={state.pending.includes(step.id)} error={state.errors[step.id]} reduced={reduced}
              onToggle={() => (state.done.includes(step.id) ? uncheck(step.id, false) : check(step.id))} onExpand={() => dispatch({ type: "expand", id: step.id, steps })} onRun={() => run(step)} />)}
          </AnimatePresence>
        </ul>
        <AnimatePresence initial={false}>
          {completed.length ? <motion.div key="completed" className={styles.group} {...collapse(reduced)}>
            <button type="button" className={styles.groupToggle} data-group-toggle="" aria-expanded={state.groupOpen} aria-controls={groupId} onClick={() => dispatch({ type: "group" })}>
              <span className={styles.srOnly}>{completed.length} completed</span>
              <span className={styles.groupLabel} aria-hidden="true"><RollingNumber value={completed.length} reduced={reduced} />&nbsp;completed</span>
              <motion.span className={styles.chevron} aria-hidden="true" initial={false} animate={{ rotate: state.groupOpen ? 0 : 180 }} transition={reduced ? { duration: 0 } : motionTokens.spring.snappy}><ChevronUp size={16} strokeWidth={1.75} /></motion.span>
            </button>
            <AnimatePresence initial={false}>
              {state.groupOpen ? <motion.div key="list" id={groupId} className={styles.groupPanel} {...collapse(reduced)}>
                <ul className={styles.list} aria-label="Completed steps">
                  <AnimatePresence initial={false}>
                    {completed.map(step => <CompletedItem key={step.id} step={step} baseId={baseId} reduced={reduced} onToggle={() => uncheck(step.id, true)} />)}
                  </AnimatePresence>
                </ul>
              </motion.div> : null}
            </AnimatePresence>
          </motion.div> : null}
        </AnimatePresence>
      </div>
    </motion.div>
    <span className={styles.srOnly} role="status">{state.message}</span>
  </section>;
}

export default OnboardingChecklist;
