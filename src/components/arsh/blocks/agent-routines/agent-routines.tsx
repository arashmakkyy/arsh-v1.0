import { useMemo, useRef, useState } from "react";
import * as Tooltip from "@radix-ui/react-tooltip";
import { Plus, X } from "lucide-react";
import { DEFAULT_LABELS } from "./labels";
import { NewRoutine } from "./new-routine";
import { RoutineRow } from "./row";
import { useRoutines } from "./use-routines";
import type { AgentRoutinesProps } from "./types";

export function AgentRoutines(props: AgentRoutinesProps) {
  const labels = useMemo(() => ({ ...DEFAULT_LABELS, ...props.labels }), [props.labels]);
  const title = props.title ?? "Routines";
  const state = useRoutines(props);
  const [newOpen, setNewOpen] = useState(false);
  const newButtonRef = useRef<HTMLButtonElement | null>(null);
  const nameRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const enabledCount = state.routines.filter(r => r.enabled).length;

  const closeNew = () => {
    setNewOpen(false);
    newButtonRef.current?.focus();
  };

  return (
    <Tooltip.Provider delayDuration={250}>
      <section
        aria-label={title}
        className={`@container mx-auto w-full max-w-[880px] text-[13px] ${props.className ?? ""}`}
      >
        <div className="rounded-3xl border border-border-subtle bg-surface shadow-resting @max-[540px]:rounded-none @max-[540px]:border-0 @max-[540px]:bg-transparent @max-[540px]:shadow-none">
        <header className="flex items-start justify-between gap-4 px-6 pt-[18px] pb-3 @max-[540px]:px-4">
          <div>
            <h2 className="font-display text-[15px] leading-[16px] font-medium text-foreground">
              <bdi dir="ltr">{title}</bdi>
            </h2>
            <p className="mt-0.5 text-[13px] leading-[19px] text-muted">
              <bdi dir="ltr">{`${enabledCount} of ${state.routines.length} ${labels.onSchedule}`}</bdi>
            </p>
          </div>
          <button
            ref={newButtonRef}
            type="button"
            aria-expanded={newOpen}
            onClick={() => (newOpen ? closeNew() : setNewOpen(true))}
            className={`flex h-8 shrink-0 items-center gap-1.5 rounded-[13px] border px-3 text-[13px] font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] ${
              newOpen ? "border-border bg-surface-muted" : "border-border-subtle bg-surface hover:bg-surface-muted"
            }`}
          >
            {newOpen ? (
              <X size={14} strokeWidth={1.5} aria-hidden="true" />
            ) : (
              <Plus size={14} strokeWidth={1.5} aria-hidden="true" />
            )}
            <bdi dir="ltr">{labels.newRoutine}</bdi>
          </button>
        </header>

        {newOpen ? (
          <div className="px-2 pb-2">
            <NewRoutine
              labels={labels}
              onCancel={closeNew}
              onAdd={routine => {
                state.save(routine, true);
                setNewOpen(false);
                state.setAnnounce(`${routine.name} added. Preview only: runs and Slack posts are simulated.`);
                newButtonRef.current?.focus();
              }}
            />
          </div>
        ) : null}

        <ul aria-label={title} className="px-2 pb-2">
          {state.routines.map((routine, index) => (
            <RoutineRow
              key={routine.id}
              routine={routine}
              now={state.now}
              labels={labels}
              open={state.openId === routine.id}
              runState={state.running[routine.id]}
              nameRef={el => { nameRefs.current[index] = el; }}
              onNameKeyDown={event => {
                let next: number | null = null;
                if (event.key === "ArrowDown") next = index + 1;
                if (event.key === "ArrowUp") next = index - 1;
                if (event.key === "Home") next = 0;
                if (event.key === "End") next = state.routines.length - 1;
                if (next !== null) {
                  event.preventDefault();
                  nameRefs.current[Math.max(0, Math.min(state.routines.length - 1, next))]?.focus();
                }
              }}
              onToggleOpen={() =>
                state.setOpenId(state.openId === routine.id ? null : routine.id)
              }
              onToggleEnabled={enabled => state.toggle(routine, enabled)}
              onRun={() => void state.startRun(routine)}
              onStop={() => state.stopRun(routine.id)}
              onScheduleChange={schedule => {
                const updated = { ...routine, schedule };
                state.save(updated, false);
                state.setAnnounce(`${routine.name} schedule updated.`);
              }}
            />
          ))}
        </ul>

        <p aria-live="polite" className="sr-only">{state.announce}</p>
        <p role="alert" className="sr-only">{state.alert}</p>
        </div>
      </section>
    </Tooltip.Provider>
  );
}
