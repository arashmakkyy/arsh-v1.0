import { useCallback, useEffect, useRef, useState } from "react";
import { sampleTasks } from "./sample-data";
import { openingScript, runScript, type Stage } from "./scripts";
import type { AgentTask, PullRequest, StartRequest } from "./types";

type Patch = Partial<AgentTask>;

export function slugify(prompt: string): string {
  const slug = prompt
    .toLowerCase()
    .replace(/\b(a|an|the)\b/g, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
    .replace(/-+$/g, "");
  return slug || "task";
}

/** Demo state and simulation; inert when the list is controlled. */
export function useDemoTasks(controlled: boolean, announce: (message: string) => void) {
  const [tasks, setTasks] = useState<AgentTask[]>(() => (controlled ? [] : sampleTasks(Date.now())));
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());
  const nextPr = useRef(482);
  const announceRef = useRef(announce);
  announceRef.current = announce;

  const patch = useCallback((id: string, value: Patch) => {
    setTasks(current =>
      current.map(task =>
        task.id === id
          ? { ...task, ...value, finishedAt: value.status === "ready" ? (value.finishedAt ?? Date.now()) : (value.finishedAt ?? task.finishedAt) }
          : task,
      ),
    );
  }, []);

  const play = useCallback(
    (task: AgentTask, stages: Stage[], onDone?: () => void) => {
      const step = (index: number) => {
        const stage = stages[index];
        if (!stage) {
          timers.current.delete(task.id);
          onDone?.();
          return;
        }
        timers.current.set(
          task.id,
          setTimeout(() => {
            patch(task.id, stage.patch);
            if (stage.patch.status === "ready") {
              announceRef.current(`“${task.title}” is ready for review.`);
            }
            step(index + 1);
          }, stage.delay),
        );
      };
      step(0);
    },
    [patch],
  );

  useEffect(() => {
    if (controlled) return;
    const opening = tasks[0];
    if (opening) play(opening, openingScript(opening));
    const map = timers.current;
    return () => {
      for (const timer of map.values()) clearTimeout(timer);
      map.clear();
    };
    // Mount only: the opening run starts once.
  }, [controlled]);

  const start = useCallback(
    (request: StartRequest): AgentTask => {
      const task: AgentTask = {
        id: `task-${Date.now().toString(36)}`,
        title: request.prompt,
        repo: request.repo,
        branch: `agent/${slugify(request.prompt)}`,
        baseBranch: request.branch,
        model: request.model,
        status: "queued",
        startedAt: Date.now(),
        steps: [{ text: "Waiting for a runner", state: "pending" }],
      };
      setTasks(current => [task, ...current]);
      play(task, runScript(task));
      return task;
    },
    [play],
  );

  const cancel = useCallback(
    (task: AgentTask) => {
      const timer = timers.current.get(task.id);
      if (timer) clearTimeout(timer);
      timers.current.delete(task.id);
      patch(task.id, {
        status: "cancelled",
        step: undefined,
        finishedAt: Date.now(),
        steps: (task.steps ?? []).map(step =>
          step.state === "active" ? { ...step, state: "pending" as const } : step,
        ),
      });
    },
    [patch],
  );

  const retry = useCallback(
    (task: AgentTask) => {
      const fresh: AgentTask = {
        ...task,
        status: "queued",
        startedAt: Date.now(),
        finishedAt: undefined,
        step: undefined,
        error: undefined,
        checks: undefined,
        files: undefined,
        pullRequest: undefined,
        steps: [{ text: "Waiting for a runner", state: "pending" }],
      };
      setTasks(current => current.map(item => (item.id === task.id ? fresh : item)));
      play(fresh, runScript(fresh));
    },
    [play],
  );

  const simulatePullRequest = useCallback((): Promise<PullRequest> => {
    const number = nextPr.current;
    nextPr.current += 1;
    return new Promise(resolve =>
      setTimeout(() => resolve({ number, state: "open" }), 900),
    );
  }, []);

  return { tasks, start, cancel, retry, simulatePullRequest };
}
