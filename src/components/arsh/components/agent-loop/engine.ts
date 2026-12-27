import type { AgentLoopStation, AgentLoopStatus } from "./agent-loop-types";
import { EPSILON, findArrivedIndex, type AgentLoopTimeline } from "./timeline";

export interface CallChip {
  kind: "call";
  beatIndex: number;
  iteration: number;
  callIndex: number;
  retry: boolean;
  failed: boolean;
}

export interface VerifyChip {
  kind: "verify";
  beatIndex: number;
  iteration: number;
}

export type ChipItem = CallChip | VerifyChip;
export type Lane = "act" | "verify";

export interface RunSnapshot {
  phase: AgentLoopStatus;
  arrivedIndex: number;
  gatheredCount: number;
  activeCall: CallChip | null;
  activeVerify: VerifyChip | null;
  lastLane: Lane | null;
  outgoing: ChipItem | null;
  live: { seq: number; text: string };
}

export interface StationEvent {
  station: AgentLoopStation;
  iteration: number;
}

export const INITIAL_SNAPSHOT: RunSnapshot = {
  phase: "ready",
  arrivedIndex: -1,
  gatheredCount: 0,
  activeCall: null,
  activeVerify: null,
  lastLane: null,
  outgoing: null,
  live: { seq: 0, text: "" },
};

export function pushLive(snapshot: RunSnapshot, text: string): RunSnapshot {
  return { ...snapshot, live: { seq: snapshot.live.seq + 1, text } };
}

export function advanceSnapshot(
  timeline: AgentLoopTimeline,
  previous: RunSnapshot,
  time: number,
  singleLane: boolean,
): { next: RunSnapshot; stationEvents: StationEvent[] } {
  const arrivedIndex = findArrivedIndex(timeline, time);
  if (arrivedIndex <= previous.arrivedIndex) {
    return { next: previous, stationEvents: [] };
  }

  let gatheredCount = previous.gatheredCount;
  let activeCall = previous.activeCall;
  let activeVerify = previous.activeVerify;
  let lastLane = previous.lastLane;
  let outgoing: ChipItem | null = null;
  const stationEvents: StationEvent[] = [];

  for (let index = previous.arrivedIndex + 1; index <= arrivedIndex; index += 1) {
    const beat = timeline.beats[index];
    if (!beat) continue;

    if (beat.kind === "gather") {
      gatheredCount = Math.max(gatheredCount, beat.iteration + 1);
      stationEvents.push({ station: "gather", iteration: beat.iteration });
      continue;
    }

    if (beat.kind === "call") {
      const previousLaneItem = lastLane === "act" ? activeCall : lastLane === "verify" ? activeVerify : null;
      outgoing = singleLane && previousLaneItem ? previousLaneItem : null;
      activeCall = {
        kind: "call",
        beatIndex: beat.index,
        iteration: beat.iteration,
        callIndex: beat.callIndex,
        retry: beat.retry,
        failed: beat.failed,
      };
      lastLane = "act";
      const previousBeat = timeline.beats[beat.index - 1];
      const firstInAct =
        !previousBeat || previousBeat.kind !== "call" || previousBeat.iteration !== beat.iteration;
      if (firstInAct) stationEvents.push({ station: "act", iteration: beat.iteration });
      continue;
    }

    if (beat.kind === "verify") {
      const previousLaneItem = lastLane === "act" ? activeCall : lastLane === "verify" ? activeVerify : null;
      outgoing = singleLane && previousLaneItem ? previousLaneItem : null;
      activeVerify = { kind: "verify", beatIndex: beat.index, iteration: beat.iteration };
      lastLane = "verify";
      stationEvents.push({ station: "verify", iteration: beat.iteration });
    }
  }

  return {
    next: {
      ...previous,
      arrivedIndex,
      gatheredCount,
      activeCall,
      activeVerify,
      lastLane,
      outgoing,
    },
    stationEvents,
  };
}

export function buildSnapshotAt(
  timeline: AgentLoopTimeline,
  time: number,
  singleLane: boolean,
): RunSnapshot {
  const { next } = advanceSnapshot(timeline, INITIAL_SNAPSHOT, time, singleLane);
  const finished = timeline.beats.length > 0 && time >= timeline.doneAt - EPSILON;
  const phase: AgentLoopStatus = finished ? (timeline.finalPass ? "done" : "stopped") : "ready";
  return { ...next, phase, outgoing: finished ? null : next.outgoing };
}

export interface RunEvaluation {
  time: number;
  snapshot: RunSnapshot;
  stationEvents: StationEvent[];
  finished: boolean;
  phase: AgentLoopStatus;
}

export function evaluateRunAt(
  timeline: AgentLoopTimeline,
  previous: RunSnapshot,
  rawTime: number,
  running: boolean,
  singleLane: boolean,
): RunEvaluation {
  const time = Math.max(0, Math.min(rawTime, timeline.doneAt));
  const { next, stationEvents } = advanceSnapshot(timeline, previous, time, singleLane);
  const finished = timeline.beats.length > 0 && time >= timeline.doneAt - EPSILON;
  const phase: AgentLoopStatus = finished
    ? timeline.finalPass
      ? "done"
      : "stopped"
    : running
      ? "running"
      : previous.phase;
  const snapshot =
    finished || phase !== previous.phase
      ? { ...next, phase, outgoing: finished ? null : next.outgoing }
      : next;
  return { time, snapshot, stationEvents, finished, phase };
}
