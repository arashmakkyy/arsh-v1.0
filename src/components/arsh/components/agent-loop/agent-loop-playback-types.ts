import type {
  AgentLoopIteration,
  AgentLoopStation,
  AgentLoopStatus,
} from "./agent-loop-types";
import type { RunSnapshot } from "./engine";
import type { AgentLoopGeometry } from "./geometry";
import type { AgentLoopTimeline } from "./timeline";

export interface PlaybackConfig {
  timeline: AgentLoopTimeline;
  iterations: AgentLoopIteration[];
  geometry: AgentLoopGeometry;
  reduced: boolean;
  summary: string;
  speed: number;
  onStationChange?: (station: AgentLoopStation, iteration: number) => void;
  onDone?: () => void;
}

export interface PlaybackHost {
  getRoot: () => HTMLElement | null;
  getConfig: () => PlaybackConfig;
  onSnapshot: (snapshot: RunSnapshot) => void;
  onPhase: (phase: AgentLoopStatus) => void;
  onRestartFocus?: () => void;
}
