import type { CSSProperties, ReactNode } from "react";

export type AgentLoopStation = "gather" | "act" | "verify";

export type AgentLoopCallStatus = "ok" | "error";

export type AgentLoopStatus = "ready" | "running" | "paused" | "done" | "stopped";

export interface AgentLoopGather {
  /** Short context block name, ideally one to three words. */
  label: string;
  /** Optional supporting line under the label. */
  detail?: string;
  /** Number of tokens the block adds to the context stack. */
  tokens: number;
  /** Optional mark shown before the label. */
  mark?: ReactNode;
}

export interface AgentLoopCall {
  /** Tool name shown in the call chip. */
  tool: string;
  /** Optional tool mark. */
  mark?: ReactNode;
  /** Short action description, ideally two to four words. */
  action: string;
  /** Short result line shown when the call resolves. */
  result: string;
  /** Set to "error" to show a failed call followed by a retry in the same action beat. */
  status?: AgentLoopCallStatus;
}

export interface AgentLoopVerify {
  /** Whether the check passed. A failed check reads as a retry note. */
  passed: boolean;
  /** Short check note. */
  note: string;
}

export interface AgentLoopIteration {
  gather: AgentLoopGather;
  /** One to three calls shown one after another. */
  calls: AgentLoopCall[];
  verify: AgentLoopVerify;
}

export interface AgentLoopModel {
  name: string;
  mark?: ReactNode;
}

export interface AgentLoopProps {
  /** Loops in order. Pass an empty array to show the ring at rest with controls off. */
  iterations?: AgentLoopIteration[];
  /** Caption while the loop is ready, running or paused. */
  task?: string;
  /** Caption once the loop ends. Defaults to a count of loops and tool calls, or a stopped note. */
  summary?: string;
  /** Model shown at the ring center. Pass null to show only the loop counter. */
  model?: AgentLoopModel | null;
  /** Card title and accessible group name. */
  title?: string;
  /** Station label overrides. Longer names truncate beside their station. */
  stationLabels?: Partial<Record<AgentLoopStation, string>>;
  /** Starts playback the first time the card is mostly in view. Reduced motion opens on the end state. */
  autoPlay?: boolean;
  /** Plays again about four seconds after a passing run reaches done. */
  loop?: boolean;
  /** Controlled playback speed. At 1 the sample run takes about 18 seconds; 0 holds still. */
  speed?: number;
  /** Starting speed when uncontrolled. The control offers 0.5, 1 and 2. */
  defaultSpeed?: number;
  /** Called when the speed control changes. */
  onSpeedChange?: (speed: number) => void;
  /** Shows play and pause, step, restart and the speed control. */
  controls?: boolean;
  /** Called once when the head reaches each station, with the zero based loop index. Fires once per beat, never per frame. */
  onStationChange?: (station: AgentLoopStation, iteration: number) => void;
  /** Called each time a run reaches the done state, including loop replays. Not called when a run ends stopped or opens on the done state under reduced motion. */
  onDone?: () => void;
  /** Class on the root element. */
  className?: string;
  /** Inline style on the root element. Set --al-accent to recolor the illustration. */
  style?: CSSProperties;
}
