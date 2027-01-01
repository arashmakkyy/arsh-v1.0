import { PROJECTS } from "./data";
import type { RowHandlers } from "./rows";
import type { ProjectSummary } from "./sidebar";
import type { BoardTask, Health } from "./types";

export const CURRENT: Record<string, string> = {
  checkout: "address", mobile: "offline", api: "limits", brand: "logo",
};

export function summarize(tasks: BoardTask[], health: Record<string, Health>,
  milestones: Record<string, string>): ProjectSummary[] {
  return PROJECTS.map((p) => {
    const list = tasks.filter((t) => t.project === p.id);
    const next = p.milestones.find((m) => m.id === (milestones[p.id] ?? CURRENT[p.id]));
    return {
      project: { ...p, health: health[p.id] ?? p.health },
      pct: list.length
        ? Math.round((list.filter((t) => t.stage === "Done").length / list.length) * 100) : 0,
      next: next ? { name: next.name, date: next.date } : undefined,
      open: list.filter((t) => t.stage !== "Done").length,
    };
  });
}

export function makeHandlers(deps: {
  setTasks: React.Dispatch<React.SetStateAction<BoardTask[]>>;
  patch: (t: BoardTask) => void;
  open: (t: BoardTask) => void;
  announce: (msg: string) => void;
}): RowHandlers {
  const { setTasks, patch, open, announce } = deps;
  return {
    onOpen: open,
    onToggle: (t) => patch({ ...t, stage: t.stage === "Done" ? "Planned" : "Done" }),
    onReorder: (t, dir) => {
      setTasks((s) => {
        const idx = s.findIndex((x) => x.id === t.id);
        const group = s.map((x, i) => ({ x, i }))
          .filter(({ x }) => x.stage === t.stage && x.project === t.project);
        const pos = group.findIndex(({ x }) => x.id === t.id);
        const swap = group[pos + dir];
        if (!swap || idx < 0) return s;
        const next = [...s];
        next[idx] = s[swap.i]!; next[swap.i] = t;
        return next;
      });
      announce(t.title);
    },
    onDrop: (dragId, target) => {
      if (dragId === target.id) return;
      setTasks((s) => {
        const drag = s.find((x) => x.id === dragId);
        if (!drag || drag.stage !== target.stage || drag.project !== target.project) return s;
        const rest = s.filter((x) => x.id !== dragId);
        rest.splice(rest.findIndex((x) => x.id === target.id), 0, drag);
        return rest;
      });
    },
  };
}
