import type { AgentLoopIteration } from "./agent-loop-types";

export type BeatKind = "gather" | "call" | "verify" | "end";

export interface TimelineBeat {
  index: number;
  kind: BeatKind;
  iteration: number;
  /** Original call index for call beats; -1 for other beats. */
  callIndex: number;
  /** True for the automatic retry beat that follows a failed call. */
  retry: boolean;
  /** True for a failed call or failed verify beat. */
  failed: boolean;
  start: number;
  arrive: number;
  settle: number;
  end: number;
}

export interface AgentLoopTimeline {
  beats: TimelineBeat[];
  loopCount: number;
  callCount: number;
  finalPass: boolean;
  doneAt: number;
  duration: number;
}

export const EPSILON = 1e-4;
export const INTRO = 0.6;
export const TRAVEL = 0.5;
export const GATHER_DROP = 0.42;
export const GATHER_HOLD = 0.08;
export const CALL_SWAP = 0.08;
export const CALL_PIN = 0.18;
export const CALL_LAND = 0.32;
export const CALL_WORK = 0.26;
export const CALL_RESULT = 0.26;
export const CALL_HOLD = 0.18;
export const VERIFY_PIN = 0.18;
export const VERIFY_LAND = 0.32;
export const VERIFY_WORK = 0.26;
export const VERIFY_RESULT = 0.26;
export const VERIFY_HOLD = 0.32;
export const FINISH_DRAW = 0.76;
export const FINISH_HOLD = 0.8;
export const LOOP_REPLAY_DELAY = 4;

export function iterationsSignature(iterations: AgentLoopIteration[]): string {
  return iterations
    .map((iteration) => {
      const calls = iteration.calls
        .map((call) => [call.tool, call.action, call.result, call.status ?? "ok"].join("\u001f"))
        .join("\u001e");
      return [
        iteration.gather.label,
        iteration.gather.detail ?? "",
        iteration.gather.tokens,
        calls,
        iteration.verify.passed ? "1" : "0",
        iteration.verify.note,
      ].join("\u001d");
    })
    .join("\u001c");
}

export function buildTimeline(iterations: AgentLoopIteration[]): AgentLoopTimeline {
  const beats: TimelineBeat[] = [];
  const hasIterations = iterations.length > 0;
  let cursor = hasIterations ? INTRO : 0;
  let callCount = 0;

  const push = (beat: Omit<TimelineBeat, "index">) => {
    beats.push({ ...beat, index: beats.length });
  };

  iterations.forEach((iteration, iterationIndex) => {
    const gatherStart = cursor;
    const gatherArrive = gatherStart + TRAVEL;
    const gatherSettle = gatherArrive + GATHER_DROP + GATHER_HOLD;
    push({
      kind: "gather",
      iteration: iterationIndex,
      callIndex: -1,
      retry: false,
      failed: false,
      start: gatherStart,
      arrive: gatherArrive,
      settle: gatherSettle,
      end: gatherSettle,
    });
    cursor = gatherSettle;

    iteration.calls.forEach((call, callIndex) => {
      callCount += 1;
      const addCallBeat = (retry: boolean, failed: boolean) => {
        const start = cursor;
        const travel = callIndex === 0 && !retry ? TRAVEL : CALL_SWAP;
        const arrive = start + travel;
        const settle = arrive + CALL_PIN + CALL_LAND + CALL_WORK + CALL_RESULT + CALL_HOLD;
        push({
          kind: "call",
          iteration: iterationIndex,
          callIndex,
          retry,
          failed,
          start,
          arrive,
          settle,
          end: settle,
        });
        cursor = settle;
      };

      if (call.status === "error") {
        addCallBeat(false, true);
        addCallBeat(true, false);
      } else {
        addCallBeat(false, false);
      }
    });

    const verifyStart = cursor;
    const verifyArrive = verifyStart + TRAVEL;
    const verifySettle =
      verifyArrive + VERIFY_PIN + VERIFY_LAND + VERIFY_WORK + VERIFY_RESULT + VERIFY_HOLD;
    push({
      kind: "verify",
      iteration: iterationIndex,
      callIndex: -1,
      retry: false,
      failed: !iteration.verify.passed,
      start: verifyStart,
      arrive: verifyArrive,
      settle: verifySettle,
      end: verifySettle,
    });
    cursor = verifySettle;
  });

  if (hasIterations) {
    const finishStart = cursor;
    const finishSettle = finishStart + FINISH_DRAW;
    push({
      kind: "end",
      iteration: iterations.length - 1,
      callIndex: -1,
      retry: false,
      failed: !(iterations[iterations.length - 1]?.verify.passed ?? true),
      start: finishStart,
      arrive: finishStart,
      settle: finishSettle,
      end: finishSettle,
    });
    cursor = finishSettle;
  }

  return {
    beats,
    loopCount: iterations.length,
    callCount,
    finalPass: iterations[iterations.length - 1]?.verify.passed ?? true,
    doneAt: cursor,
    duration: hasIterations ? cursor + FINISH_HOLD : 0,
  };
}

export function findBeatIndexAt(timeline: AgentLoopTimeline, time: number): number {
  let found = -1;
  for (const beat of timeline.beats) {
    if (beat.start <= time + EPSILON) found = beat.index;
    else break;
  }
  return found;
}

export function findArrivedIndex(timeline: AgentLoopTimeline, time: number): number {
  let found = -1;
  for (const beat of timeline.beats) {
    if (beat.arrive <= time + EPSILON) found = beat.index;
    else break;
  }
  return found;
}

export function nextSettle(timeline: AgentLoopTimeline, time: number): number | null {
  for (const beat of timeline.beats) {
    if (beat.settle > time + EPSILON) return beat.settle;
  }
  return null;
}
