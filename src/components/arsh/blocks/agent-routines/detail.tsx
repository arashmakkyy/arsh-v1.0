import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { Check } from "lucide-react";
import { MODEL_NAMES } from "./marks";
import { SlackLogo } from "./brand-icons";
import { durationWords, runDate, runWhen } from "./schedule";
import { ScheduleEditor } from "./schedule-editor";
import { StatusIcon, statusWord } from "./ticks";
import { Shimmer } from "./shimmer";
import type { RunState } from "./use-routines";
import type { AgentRoutinesLabels, Routine, RoutineSchedule } from "./types";

function highlightKeys(text: string) {
  const parts = text.split(/(\b[A-Z]{2,}-\d+\b|#\d+\b|#[a-z][\w-]*)/g);
  return parts.map((part, i) =>
    /^([A-Z]{2,}-\d+|#\d+|#[a-z][\w-]*)$/.test(part) ? (
      <span key={i} className="text-foreground">{part}</span>
    ) : (
      part
    ),
  );
}

/** Streams the report in 15-40 character chunks; settled text never re-renders. */
function useStreamed(text: string, reduced: boolean | null) {
  const [shown, setShown] = useState(reduced ? text.length : 0);
  const prev = useRef(text);
  useEffect(() => {
    if (reduced) { setShown(text.length); return; }
    if (prev.current !== text) { prev.current = text; setShown(0); }
    let raf = 0;
    let last = performance.now();
    const step = (t: number) => {
      if (t - last >= 32) {
        last = t;
        setShown(n => Math.min(text.length, n + 15 + Math.floor(Math.random() * 26)));
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [text, reduced]);
  return text.slice(0, shown);
}

function Report({ routine, labels }: { routine: Routine; labels: AgentRoutinesLabels }) {
  const reduced = useReducedMotion();
  const streamed = useStreamed(routine.report ?? "", reduced);
  const lines = streamed.split("\n");
  const [title, ...rest] = lines;
  const bullets = rest.filter(l => l.startsWith("- "));
  const paragraphs = rest.filter(l => l && !l.startsWith("- "));
  const firstBullet = rest.findIndex(l => l.startsWith("- "));
  const lead = firstBullet === -1 ? paragraphs : rest.slice(0, firstBullet).filter(Boolean);
  const tail = firstBullet === -1 ? [] : rest.slice(firstBullet).filter(l => l && !l.startsWith("- "));
  return (
    <div dir="auto" className="mt-2 text-[13px] leading-[20px]">
      <p className="text-foreground"><bdi dir="ltr">{title}</bdi></p>
      {lead.map((line, i) => (
        <p key={`lead-${i}`} className="mt-1 text-muted"><bdi dir="ltr">{highlightKeys(line)}</bdi></p>
      ))}
      {bullets.length ? (
        <ul className="mt-1 space-y-1 ps-[18px]">
          {bullets.map((line, i) => (
            <li key={i} className="relative text-muted">
              <span aria-hidden="true" className="absolute -start-[14px]">•</span>
              <bdi dir="ltr">{highlightKeys(line.slice(2))}</bdi>
            </li>
          ))}
        </ul>
      ) : null}
      {tail.map((line, i) => (
        <p key={`tail-${i}`} className="mt-1 text-muted"><bdi dir="ltr">{highlightKeys(line)}</bdi></p>
      ))}
      <p className="mt-2.5 flex items-center gap-1.5 text-xs leading-[17px] text-muted">
        {routine.destination === "Direct message" ? (
          <bdi dir="ltr">{labels.sentAsDirectMessage}</bdi>
        ) : (
          <>
            <SlackLogo size={13} />
            <bdi dir="ltr">{labels.postedTo}</bdi>
            <bdi dir="ltr" className="text-foreground">{routine.destination}</bdi>
          </>
        )}
      </p>
    </div>
  );
}

interface DetailProps {
  routine: Routine;
  now: Date;
  labels: AgentRoutinesLabels;
  runState?: RunState;
  onScheduleChange: (schedule: RoutineSchedule) => void;
}

export function RoutineDetail({ routine, now, labels, runState, onScheduleChange }: DetailProps) {
  const latest = routine.history[routine.history.length - 1];
  const steps = routine.steps?.length ? routine.steps : ["Working", "Posting the result"];
  return (
    <div className="px-4 pt-2 pb-[18px]">
      <section aria-label={labels.latestRun}>
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h3 className="text-[13px] leading-[14px] font-medium text-foreground">{labels.latestRun}</h3>
          {runState ? (
            <p className="text-xs leading-[17px] text-muted">
              <bdi dir="ltr">{`Step ${runState.step + 1} of ${steps.length}`}</bdi>
            </p>
          ) : latest ? (
            <p className="flex items-center gap-1.5 text-xs leading-[17px] whitespace-nowrap">
              <span className="flex items-center gap-1 font-medium text-foreground">
                <StatusIcon status={latest.status} />
                <bdi dir="ltr">{statusWord(latest.status, labels)}</bdi>
              </span>
              <bdi dir="ltr" className="text-muted">
                {`${runWhen(runDate(latest), now, labels)} · ${durationWords(latest.durationMs)} · ${MODEL_NAMES[routine.model]}`}
              </bdi>
            </p>
          ) : null}
        </div>
        {runState ? (
          <ol className="mt-2.5 space-y-1.5 text-[13px] leading-[20px]">
            {steps.map((step, i) => (
              <li
                key={step}
                aria-current={i === runState.step ? "step" : undefined}
                className={`flex items-center gap-2 ${i < runState.step ? "text-muted" : i === runState.step ? "text-foreground" : "text-muted opacity-60"}`}
              >
                {i < runState.step ? (
                  <Check size={13} strokeWidth={1.5} aria-hidden="true" className="shrink-0 text-success" />
                ) : (
                  <span aria-hidden="true" className={`h-[7px] w-[7px] shrink-0 rounded-full ${i === runState.step ? "bg-accent" : "bg-border-strong"}`} />
                )}
                {i === runState.step ? <Shimmer text={step} /> : <bdi dir="ltr">{step}</bdi>}
                <span className="sr-only">{i < runState.step ? ", done" : i === runState.step ? ", in progress" : ", waiting"}</span>
              </li>
            ))}
          </ol>
        ) : routine.report ? (
          <Report routine={routine} labels={labels} />
        ) : null}
      </section>
      <section aria-label={labels.instructions} className="mt-5">
        <h3 className="text-[13px] leading-[14px] font-medium text-foreground">{labels.instructions}</h3>
        <p dir="auto" className="mt-2 text-[13px] leading-[20px] text-muted">
          <bdi dir="ltr">{routine.instruction}</bdi>
        </p>
      </section>
      <section aria-label={labels.schedule} className="mt-5">
        <h3 className="text-[13px] leading-[14px] font-medium text-foreground">{labels.schedule}</h3>
        <ScheduleEditor routine={routine} labels={labels} onChange={onScheduleChange} />
      </section>
    </div>
  );
}
