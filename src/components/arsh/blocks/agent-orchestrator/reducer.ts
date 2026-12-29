import type {
  OrchestratorEvent,
  OrchestratorSubtask,
  OrchestratorWorker,
} from "./types";

export type LaneStatus =
  | "waiting"
  | "planned"
  | "queued"
  | "starting"
  | "tool"
  | "failed"
  | "returned"
  | "gaveup"
  | "stopped";

export interface LogRow {
  icon: string;
  title: string;
  target?: string;
  detail?: string;
  detailTone?: "muted" | "danger" | "success";
  timeMs?: number;
}

export interface Lane {
  subtask: OrchestratorSubtask;
  worker: OrchestratorWorker;
  status: LaneStatus;
  tool?: string;
  target?: string;
  output: string;
  result: string;
  tokens: number;
  cost: number;
  startedAt: number | null;
  endedAt: number | null;
  toolStartedAt: number | null;
  retryEndsAt: number | null;
  log: LogRow[];
  toolCount: number;
}

export type Phase = "idle" | "planning" | "running" | "merging" | "done" | "stopped";

export interface OrchestratorState {
  phase: Phase;
  plan: OrchestratorSubtask[];
  lanes: Lane[];
  summary: string;
  leadTokens: number;
  leadCost: number;
  startedAt: number | null;
  endedAt: number | null;
  announcement: string;
}

export const initialState: OrchestratorState = {
  phase: "idle",
  plan: [],
  lanes: [],
  summary: "",
  leadTokens: 0,
  leadCost: 0,
  startedAt: null,
  endedAt: null,
  announcement: "",
};


export function applyEvent(prev: OrchestratorState, event: OrchestratorEvent): OrchestratorState {
const at = Date.now();
const lanes = prev.lanes.map((lane) => ({ ...lane, log: [...lane.log] }));
const laneOf = (id?: string) =>
  lanes.find((lane) => lane.subtask.id === id);
const next = { ...prev, lanes };
switch (event.type) {
  case "plan": {
    next.plan = [...prev.plan, event.subtask];
    const lane = laneOf(event.subtask.id);
    if (lane && lane.status === "waiting") lane.status = "planned";
    next.announcement = `Planned: ${event.subtask.instruction ?? event.subtask.title}`;
    break;
  }
  case "dispatch": {
    const lane = laneOf(event.subtaskId);
    if (lane) {
      lane.status = "starting";
      lane.startedAt = at;
      next.announcement = `Dispatched ${lane.subtask.title} to ${lane.worker.name}.`;
    }
    next.phase = "running";
    break;
  }
  case "tool": {
    const lane = laneOf(event.subtaskId);
    if (lane) {
      lane.status = "tool";
      lane.tool = event.tool;
      lane.target = event.target;
      lane.toolStartedAt = at;
      lane.toolCount++;
      lane.log.push({
        icon: event.tool,
        title: event.tool,
        target: event.target,
      });
    }
    break;
  }
  case "toolResult": {
    const lane = laneOf(event.subtaskId);
    const row = lane?.log[lane.log.length - 1];
    if (lane && row) {
      row.detail = event.detail;
      row.timeMs = at - (lane.toolStartedAt ?? at);
    }
    break;
  }
  case "output": {
    const lane = laneOf(event.subtaskId);
    if (lane)
      lane.output = event.newLine ? event.delta : lane.output + event.delta;
    break;
  }
  case "usage": {
    if (event.subtaskId) {
      const lane = laneOf(event.subtaskId);
      if (lane) {
        lane.tokens += event.tokens;
        lane.cost += event.cost;
      }
    } else {
      next.leadTokens = prev.leadTokens + event.tokens;
      next.leadCost = prev.leadCost + event.cost;
    }
    break;
  }
  case "error": {
    const lane = laneOf(event.subtaskId);
    if (lane) {
      lane.status = "failed";
      lane.output = event.message;
      lane.retryEndsAt = at + (event.retryInMs ?? 2000);
      const row = lane.log[lane.log.length - 1];
      if (row) {
        row.title = `${row.title} failed`;
        row.detail = event.message;
        row.detailTone = "danger";
        row.timeMs = at - (lane.toolStartedAt ?? at);
      }
      next.announcement = `${lane.subtask.title} failed. ${event.message}. Retrying.`;
    }
    break;
  }
  case "retry": {
    const lane = laneOf(event.subtaskId);
    if (lane) {
      lane.status = "starting";
      lane.retryEndsAt = null;
      lane.log.push({
        icon: "retry",
        title: "Retried",
        detail: "Attempt 2",
      });
    }
    break;
  }
  case "result": {
    const lane = laneOf(event.subtaskId);
    if (lane) {
      lane.status = "returned";
      lane.result = event.text;
      lane.output = event.text;
      lane.endedAt = at;
      const row = lane.log[lane.log.length - 1];
      if (row && row.timeMs === undefined)
        row.timeMs = at - (lane.toolStartedAt ?? at);
      lane.log.push({
        icon: "returned",
        title: "Returned to the lead",
        detail: event.text,
        detailTone: "success",
      });
      next.announcement = `${lane.subtask.title} returned.`;
    }
    if (lanes.every((l) => l.status === "returned" || l.status === "gaveup"))
      next.phase = "merging";
    break;
  }
  case "fail": {
    const lane = laneOf(event.subtaskId);
    if (lane) {
      lane.status = "gaveup";
      lane.output = event.message;
      lane.endedAt = at;
    }
    break;
  }
  case "summary": {
    next.phase = "merging";
    next.summary = prev.summary + event.delta;
    if (!prev.summary) next.announcement = "Writing the summary.";
    break;
  }
  case "done": {
    next.phase = "done";
    next.endedAt = at;
    break;
  }
}
  return next;
}

