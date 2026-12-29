import type { ReactNode } from "react";

export interface SpeechVoice {
  id: string;
  name: string;
  description?: string;
}

export type SpeechSpeed = 1 | 1.5 | 2;

export interface SpeechTiming {
  start: number;
  end: number;
}

export interface SpeechAudio {
  src?: string;
  timings?: SpeechTiming[];
  duration?: number;
}

export interface SpeechRequest {
  text: string;
  voice: SpeechVoice;
  signal: AbortSignal;
}

export interface SpeechPlaybackEvent {
  time: number;
  duration: number;
  wordIndex: number;
  voice: SpeechVoice;
  speed: SpeechSpeed;
}

export interface SpeechWordEvent extends SpeechPlaybackEvent {
  word: string;
}

export interface SpeechPlayerLabels {
  readAloud?: string;
  copyReply?: string;
  copied?: string;
  goodResponse?: string;
  badResponse?: string;
  play?: string;
  pause?: string;
  playAgain?: string;
  retry?: string;
  preparingAudio?: string;
  stopReading?: string;
  seek?: string;
  playbackSpeed?: string;
  voice?: string;
  voiceMenu?: string;
  simulatedNote?: string;
  preparingVoice?: string;
  switchingVoice?: string;
  errorTitle?: string;
  errorShort?: string;
}

export interface SpeechPlayerProps {
  text?: string;
  synthesize?: (request: SpeechRequest) => Promise<SpeechAudio>;
  voices?: SpeechVoice[];
  voice?: string;
  defaultVoice?: string;
  onVoiceChange?: (voice: SpeechVoice) => void;
  speed?: SpeechSpeed;
  defaultSpeed?: SpeechSpeed;
  onSpeedChange?: (speed: SpeechSpeed) => void;
  onPlay?: (event: SpeechPlaybackEvent) => void;
  onPause?: (event: SpeechPlaybackEvent) => void;
  onEnd?: (event: SpeechPlaybackEvent) => void;
  onSeek?: (event: SpeechPlaybackEvent) => void;
  onWordChange?: (event: SpeechWordEvent) => void;
  onClose?: () => void;
  author?: { name: string; mark?: ReactNode } | null;
  actions?: ReactNode;
  autoPlay?: boolean;
  simulated?: boolean;
  variant?: "card" | "plain";
  labels?: SpeechPlayerLabels;
  className?: string;
}

export type SpeechStatus =
  | "idle"
  | "preparing"
  | "playing"
  | "paused"
  | "finished"
  | "failed";
