export interface VoiceMessage {
  id: string;
  duration: number;
  peaks: number[];
  from?: string;
  avatar?: string;
  meta?: string;
}

export interface VoiceRecorderLabels {
  messages: string;
  record: string;
  hint: string;
  discard: string;
  stop: (time: string) => string;
  send: string;
  playPreview: string;
  pausePreview: string;
  playMessage: (from: string | undefined, time: string) => string;
  pauseMessage: (from: string | undefined, time: string) => string;
  recording: string;
  recorded: (time: string) => string;
  sent: string;
  discarded: string;
}

export const DEFAULT_LABELS: VoiceRecorderLabels = {
  messages: "Messages",
  record: "Record voice note",
  hint: "Record a voice note",
  discard: "Discard voice note",
  stop: (time) => `Stop recording at ${time}`,
  send: "Send voice note",
  playPreview: "Play preview",
  pausePreview: "Pause preview",
  playMessage: (from, time) =>
    from ? `Play voice message from ${from}, ${time}` : `Play voice message, ${time}`,
  pauseMessage: (from, time) =>
    from ? `Pause voice message from ${from}, ${time}` : `Pause voice message, ${time}`,
  recording: "Recording",
  recorded: (time) => `Recorded ${time}. Play it back or send it.`,
  sent: "Voice note sent",
  discarded: "Voice note discarded",
};

export interface VoiceRecorderProps {
  defaultMessages?: VoiceMessage[];
  onSend?: (message: VoiceMessage) => void;
  onCancel?: () => void;
  maxDuration?: number;
  sentMeta?: string;
  label?: string;
  labels?: Partial<VoiceRecorderLabels>;
  className?: string;
}
