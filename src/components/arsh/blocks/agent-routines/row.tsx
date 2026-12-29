import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import * as SwitchPrimitive from "@radix-ui/react-switch";
import { Check, ChevronDown, Play, Square } from "lucide-react";
import { RoutineDetail } from "./detail";
import { MarksRow, marksSentence } from "./marks";
import { countdownWords, nextRun, runDate, runWhenLower, scheduleWords } from "./schedule";
import { Ticks } from "./ticks";
import { Shimmer } from "./shimmer";
import { motionTokens } from "./motion";
import type { RunState } from "./use-routines";
import type { AgentRoutinesLabels, Routine, RoutineSchedule } from "./types";

export const accentLift =
  "light-dark(var(--accent), oklch(from var(--accent) calc(max(l, min(l + 0.08, 0.63))) c h))";


interface RowProps {
  routine: Routine;
  now: Date;
  labels: AgentRoutinesLabels;
  open: boolean;
  runState?: RunState;
  onToggleOpen: () => void;
  onToggleEnabled: (enabled: boolean) => void;
  onRun: () => void;
  onStop: () => void;
  onScheduleChange: (schedule: RoutineSchedule) => void;
  onNameKeyDown: (event: React.KeyboardEvent) => void;
  nameRef: (el: HTMLButtonElement | null) => void;
}

export function RoutineRow(props: RowProps) {
  const { routine, now, labels, open, runState } = props;
  const reduced = useReducedMotion();
  const latest = routine.history[routine.history.length - 1];
  const steps = routine.steps?.length ? routine.steps : ["Working", "Posting the result"];
  const series = `var(--series-${routine.accent ?? 1})`;

  return (
    <li className="relative">
      <div
        className={`relative rounded-2xl transition-colors duration-300 ${open ? "bg-surface-muted" : ""}`}
      >
        <div
          className="group relative px-4 pt-3.5 pb-3.5 @max-[540px]:px-2 @max-[540px]:pt-3 @max-[540px]:pb-3"
          onClick={event => {
            if ((event.target as HTMLElement).closest("button, [role='switch'], [role='group'], a, input, select")) return;
            props.onToggleOpen();
          }}
        >
          <div className="flex h-8 items-center justify-between gap-3 @max-[540px]:h-6">
            <button
              ref={props.nameRef}
              type="button"
              aria-expanded={open}
              onClick={props.onToggleOpen}
              onKeyDown={props.onNameKeyDown}
              className="flex min-w-0 items-center gap-1.5 rounded-md text-[13px] leading-[19px] font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
            >
              <bdi dir="ltr" className="truncate">{routine.name}</bdi>
              <ChevronDown
                size={13}
                strokeWidth={1.5}
                aria-hidden="true"
                className={`shrink-0 text-muted transition-transform duration-300 ${open ? "rotate-180" : ""}`}
              />
            </button>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                aria-label={runState ? `${labels.stop} ${routine.name}` : `Run ${routine.name} now`}
                onClick={runState ? props.onStop : props.onRun}
                className={`flex h-8 w-[100px] items-center justify-center gap-1.5 rounded-[13px] px-3 text-[13px] font-medium whitespace-nowrap text-secondary outline-none transition-opacity duration-200 hover:bg-surface-muted focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] @max-[420px]:w-8 @max-[420px]:px-0 ${runState ? "bg-[color-mix(in_oklch,var(--foreground)_6%,transparent)]" : ""} ${
                  open || runState ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                }`}
              >
                {runState ? (
                  <Square size={11} strokeWidth={1.5} aria-hidden="true" className="fill-current" />
                ) : (
                  <Play size={12} strokeWidth={1.5} aria-hidden="true" className="text-accent" />
                )}
                <span className="@max-[420px]:sr-only">
                  <bdi dir="ltr">{runState ? labels.stop : labels.runNow}</bdi>
                </span>
              </button>
              <SwitchPrimitive.Root
                checked={routine.enabled}
                onCheckedChange={props.onToggleEnabled}
                aria-label={`Run ${routine.name} on schedule`}
                className={`relative h-6 w-[42px] shrink-0 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] ${open ? "" : "@max-[540px]:hidden"}`}
                style={{
                  backgroundColor: routine.enabled
                    ? accentLift
                    : "color-mix(in oklch, var(--foreground) 12%, transparent)",
                }}
              >
                <SwitchPrimitive.Thumb
                  className="block h-[18px] w-[18px] rounded-full bg-[var(--control-thumb)] shadow-resting transition-transform duration-200 data-[state=checked]:translate-x-[21px] data-[state=unchecked]:translate-x-[3px] rtl:data-[state=checked]:-translate-x-[21px] rtl:data-[state=unchecked]:-translate-x-[3px]"
                />
              </SwitchPrimitive.Root>
            </div>
          </div>

          <div className="mt-2 flex h-[17px] items-center justify-between gap-3 @max-[540px]:mt-1.5">
            <p className="flex min-w-0 items-center gap-1.5 text-xs leading-[17px] whitespace-nowrap text-muted">
              <bdi dir="ltr">{scheduleWords(routine.schedule)}</bdi>
              <span aria-hidden="true" className="text-muted">·</span>
              {runState ? (
                <>
                  <Shimmer text={labels.running} />
                  <span aria-hidden="true">·</span>
                  <span className="truncate">
                    <Shimmer text={steps[runState.step] ?? ""} />
                  </span>
                </>
              ) : routine.enabled ? (
                <bdi dir="ltr" className="tabular-nums">
                  {countdownWords(nextRun(routine.schedule, now), now)}
                </bdi>
              ) : (
                <bdi dir="ltr">{labels.paused}</bdi>
              )}
            </p>
            {latest ? (
              <span
                className="inline-flex h-4 shrink-0 items-center gap-1 rounded-full px-2 text-xs leading-4 font-medium whitespace-nowrap @max-[540px]:hidden"
                style={{
                  color: "oklch(from var(--tone-green) calc(l * 0.98) calc(c * 1.3) calc(h - 12))",
                  backgroundColor: "color-mix(in oklch, var(--tone-green) 11%, transparent)",
                }}
              >
                <Check size={11} strokeWidth={1.5} aria-hidden="true" />
                <span className="sr-only">{`${latest.status === "success" ? labels.succeeded : latest.status}, `}</span>
                <bdi dir="ltr">{`${labels.last} ${runWhenLower(runDate(latest), now, labels)}`}</bdi>
              </span>
            ) : null}
          </div>

          <div className="mt-2.5 flex h-[17px] items-center justify-between gap-3 @max-[540px]:mt-2">
            <MarksRow routine={routine} />
            <Ticks routine={routine} now={now} labels={labels} />
          </div>
          <p className="sr-only">{marksSentence(routine)}</p>
          {runState ? (
            <div aria-hidden="true" className="absolute inset-x-4 bottom-0 h-[2px] overflow-hidden rounded-full">
              <motion.div
                className="h-full rounded-full"
                style={{ backgroundColor: series }}
                animate={{ width: `${Math.round(runState.progress * 100)}%` }}
                transition={{ duration: 0.3, ease: "easeOut" }}
              />
            </div>
          ) : null}
        </div>

        <AnimatePresence initial={false}>
          {open ? (
            <motion.div
              key="detail"
              initial={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
              animate={reduced ? { opacity: 1 } : { height: "auto", opacity: 1 }}
              exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
              transition={
                reduced
                  ? { duration: 0.12 }
                  : { height: motionTokens.spring.smooth, opacity: { duration: 0.22, delay: 0.05 } }
              }
              className="overflow-hidden"
            >
              <RoutineDetail
                routine={routine}
                now={now}
                labels={labels}
                runState={runState}
                onScheduleChange={props.onScheduleChange}
              />
            </motion.div>
          ) : null}
        </AnimatePresence>

      </div>
    </li>
  );
}
