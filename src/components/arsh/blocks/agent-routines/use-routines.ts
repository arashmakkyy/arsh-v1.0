import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { nextRun } from "./schedule";
import { SAMPLE_ROUTINES, SIMULATED_REPORTS } from "./sample-data";
import type { AgentRoutinesProps, Routine, RoutineRun } from "./types";

export interface RunState {
  step: number;
  progress: number;
}

const DEMO_START = new Date(2026, 9, 20, 6, 45, 0).getTime();

export function useRoutines(props: AgentRoutinesProps) {
  const [routines, setRoutines] = useState<Routine[]>(() => props.routines ?? SAMPLE_ROUTINES);
  const lastProp = useRef(props.routines);
  useEffect(() => {
    if (props.routines && props.routines !== lastProp.current) {
      lastProp.current = props.routines;
      setRoutines(props.routines);
    }
  }, [props.routines]);

  const baseRef = useRef<{ wall: number; clock: number } | null>(null);
  if (!baseRef.current) {
    const clock = props.now
      ? new Date(props.now).getTime()
      : props.routines
        ? Date.now()
        : DEMO_START;
    baseRef.current = { wall: Date.now(), clock };
  }
  const [nowMs, setNowMs] = useState(baseRef.current.clock);
  useEffect(() => {
    const tick = () => {
      const base = baseRef.current!;
      setNowMs(base.clock + (Date.now() - base.wall));
    };
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);
  const now = useMemo(() => new Date(nowMs), [nowMs]);

  const [openId, setOpenId] = useState<string | null>(props.defaultOpenId ?? null);
  const [running, setRunning] = useState<Record<string, RunState>>({});
  const [announce, setAnnounce] = useState("");
  const [alert, setAlert] = useState("");
  const controllers = useRef(new Map<string, AbortController>());
  const routinesRef = useRef(routines);
  routinesRef.current = routines;
  const nowRef = useRef(nowMs);
  nowRef.current = nowMs;

  const landRun = useCallback((id: string, run: RoutineRun, report?: string) => {
    setRoutines(prev =>
      prev.map(r =>
        r.id === id ? { ...r, history: [...r.history, run], report: report ?? r.report } : r,
      ),
    );
  }, []);

  const startRun = useCallback(
    async (routine: Routine) => {
      if (controllers.current.has(routine.id)) return;
      const controller = new AbortController();
      controllers.current.set(routine.id, controller);
      const steps = routine.steps?.length ? routine.steps : ["Working", "Posting the result"];
      const startedAt = Date.now();
      setRunning(prev => ({ ...prev, [routine.id]: { step: 0, progress: 0 } }));
      setAnnounce(`${routine.name} started. ${steps[0]}.`);
      let step = 0;
      const timer = window.setInterval(() => {
        const elapsed = Date.now() - startedAt;
        const per = 900;
        step = Math.min(steps.length - 1, Math.floor(elapsed / per));
        const progress = Math.min(0.96, elapsed / (per * steps.length));
        setRunning(prev =>
          prev[routine.id] ? { ...prev, [routine.id]: { step, progress } } : prev,
        );
      }, 100);
      const finish = () => {
        window.clearInterval(timer);
        controllers.current.delete(routine.id);
        setRunning(prev => {
          const next = { ...prev };
          delete next[routine.id];
          return next;
        });
      };
      try {
        const result = props.onRun?.(routine);
        if (result === undefined || result === null) {
          await new Promise<void>((resolve, reject) => {
            const id = window.setTimeout(resolve, 900 * steps.length);
            controller.signal.addEventListener("abort", () => {
              window.clearTimeout(id);
              reject(new DOMException("Stopped", "AbortError"));
            });
          });
          const sim = SIMULATED_REPORTS[routine.id];
          const run: RoutineRun = {
            id: `run-${Date.now()}`,
            status: "success",
            at: nowRef.current,
            durationMs: Math.max(1000, Date.now() - startedAt),
            summary: sim?.summary ?? `Posted to ${routine.destination}`,
          };
          finish();
          landRun(routine.id, run, sim?.report);
          setAnnounce(`${routine.name} succeeded. ${run.summary}. Preview only: runs and Slack posts are simulated.`);
        } else {
          const resolved = await Promise.race([
            Promise.resolve(result),
            new Promise<never>((_, reject) =>
              controller.signal.addEventListener("abort", () =>
                reject(new DOMException("Stopped", "AbortError")),
              ),
            ),
          ]);
          finish();
          landRun(routine.id, resolved.run, resolved.report);
          setAnnounce(
            `${routine.name} ${resolved.run.status === "success" ? "succeeded" : resolved.run.status}. ${resolved.run.summary}`,
          );
        }
      } catch (error) {
        finish();
        if (error instanceof DOMException && error.name === "AbortError") {
          setAnnounce(`${routine.name} stopped.`);
        } else {
          const message = error instanceof Error ? error.message : "The run failed.";
          landRun(routine.id, {
            id: `run-${Date.now()}`,
            status: "failed",
            at: nowRef.current,
            durationMs: Math.max(1000, Date.now() - startedAt),
            summary: message,
          });
          setAlert(`${routine.name} failed at step ${step + 1} of ${steps.length}: ${message}`);
        }
      }
    },
    [landRun, props],
  );

  const stopRun = useCallback((id: string) => {
    controllers.current.get(id)?.abort();
  }, []);

  useEffect(() => {
    const map = controllers.current;
    return () => map.forEach(c => c.abort());
  }, []);

  // A schedule that comes due while the card is open starts a run.
  const prevNow = useRef(nowMs);
  useEffect(() => {
    const prev = prevNow.current;
    prevNow.current = nowMs;
    if (nowMs - prev > 5000) return;
    for (const routine of routinesRef.current) {
      if (!routine.enabled || controllers.current.has(routine.id)) continue;
      const due = nextRun(routine.schedule, new Date(prev)).getTime();
      if (due > prev && due <= nowMs) void startRun(routine);
    }
  }, [nowMs, startRun]);

  const toggle = useCallback(
    (routine: Routine, enabled: boolean) => {
      setRoutines(prev => prev.map(r => (r.id === routine.id ? { ...r, enabled } : r)));
      props.onToggle?.(routine.id, enabled);
      setAnnounce(`${routine.name} ${enabled ? "resumed" : "paused"}.`);
    },
    [props],
  );

  const save = useCallback(
    (routine: Routine, created: boolean) => {
      setRoutines(prev =>
        created ? [...prev, routine] : prev.map(r => (r.id === routine.id ? routine : r)),
      );
      props.onSave?.(routine, { created });
    },
    [props],
  );

  return {
    routines, now, openId, setOpenId, running, announce, alert, setAnnounce,
    startRun, stopRun, toggle, save,
  };
}
