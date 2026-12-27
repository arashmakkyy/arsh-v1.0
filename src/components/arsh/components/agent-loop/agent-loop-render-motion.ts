import type { AgentLoopIteration } from "./agent-loop-types";
import {
  clamp01,
  mirroredPolar,
  stationAngle,
  type AgentLoopGeometry,
} from "./geometry";
import {
  EPSILON,
  findBeatIndexAt,
  type AgentLoopTimeline,
  type TimelineBeat,
} from "./timeline";
import { READY_ANGLE } from "./geometry";

export interface FrameInput {
  root: HTMLElement | null;
  time: number;
  moving: boolean;
  timeline: AgentLoopTimeline;
  geometry: AgentLoopGeometry;
  iterations: AgentLoopIteration[];
  reduced: boolean;
  speed: number;
}

const SPRING_OMEGA = 24;

export function easeOutCubic(value: number): number {
  const clamped = clamp01(value);
  return 1 - Math.pow(1 - clamped, 3);
}

function easeInOutCubic(value: number): number {
  const clamped = clamp01(value);
  return clamped < 0.5 ? 4 * clamped ** 3 : 1 - Math.pow(-2 * clamped + 2, 3) / 2;
}

function easeDerivative(value: number): number {
  const clamped = clamp01(value);
  return clamped < 0.5 ? 12 * clamped ** 2 : 3 * Math.pow(2 - 2 * clamped, 2);
}

export function springAt(value: number, duration: number): number {
  if (value <= 0) return 0;
  const raw = (x: number) => 1 - (1 + SPRING_OMEGA * x) * Math.exp(-SPRING_OMEGA * x);
  return clamp01(raw(Math.min(value, duration)) / raw(duration));
}

function beatEndpoints(
  beat: TimelineBeat,
  previous: TimelineBeat | undefined,
  geometry: AgentLoopGeometry,
): { from: number; to: number } {
  if (beat.kind === "gather") {
    return {
      from:
        beat.iteration === 0
          ? READY_ANGLE
          : stationAngle(geometry, "verify", beat.iteration - 1),
      to: stationAngle(geometry, "gather", beat.iteration),
    };
  }
  if (beat.kind === "call") {
    const to = stationAngle(geometry, "act", beat.iteration);
    const sameAct = previous?.kind === "call" && previous.iteration === beat.iteration;
    if (beat.retry || beat.callIndex > 0 || sameAct) return { from: to, to };
    return { from: stationAngle(geometry, "gather", beat.iteration), to };
  }
  if (beat.kind === "verify") {
    const previousAct = previous?.kind === "call" && previous.iteration === beat.iteration;
    return {
      from: stationAngle(geometry, previousAct ? "act" : "gather", beat.iteration),
      to: stationAngle(geometry, "verify", beat.iteration),
    };
  }
  const last = stationAngle(geometry, "verify", beat.iteration);
  return { from: last, to: last };
}

export function headState(
  timeline: AgentLoopTimeline,
  geometry: AgentLoopGeometry,
  time: number,
  reduced: boolean,
  speed: number,
): { angle: number; angularSpeed: number } {
  const index = findBeatIndexAt(timeline, time);
  if (index < 0) return { angle: READY_ANGLE, angularSpeed: 0 };
  const beat = timeline.beats[index];
  if (!beat) return { angle: READY_ANGLE, angularSpeed: 0 };
  const { from, to } = beatEndpoints(beat, timeline.beats[index - 1], geometry);
  const travel = beat.arrive - beat.start;
  if (beat.kind === "end" || travel <= EPSILON) return { angle: to, angularSpeed: 0 };
  if (time >= beat.arrive - EPSILON) return { angle: to, angularSpeed: 0 };
  if (reduced) return { angle: from, angularSpeed: 0 };
  const progress = clamp01((time - beat.start) / travel);
  return {
    angle: from + (to - from) * easeInOutCubic(progress),
    angularSpeed: (Math.abs(to - from) * easeDerivative(progress) * Math.max(0, speed)) / travel,
  };
}

export function trailArcPath(
  geometry: AgentLoopGeometry,
  start: number,
  end: number,
): string {
  const span = end - start;
  if (span <= 0.01) return "";
  const from = mirroredPolar(
    geometry.cx,
    geometry.cy,
    geometry.radius,
    start,
    geometry.mirror,
  );
  const to = mirroredPolar(geometry.cx, geometry.cy, geometry.radius, end, geometry.mirror);
  const large = span > 180 ? 1 : 0;
  const sweep = geometry.mirror ? 0 : 1;
  return `M ${from.x.toFixed(2)} ${from.y.toFixed(2)} A ${geometry.radius.toFixed(2)} ${geometry.radius.toFixed(2)} 0 ${large} ${sweep} ${to.x.toFixed(2)} ${to.y.toFixed(2)}`;
}
