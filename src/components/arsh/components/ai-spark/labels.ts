export type AiSparkStatus = "idle" | "thinking" | "generating" | "done" | "error";

export interface AiSparkLabels {
  idle: string;
  thinking: string;
  generating: string;
  done: string;
  error: string;
  announceIdle: string;
  announceThinking: string;
  announceGenerating: string;
  announceDone: string;
  announceError: string;
}

export const DEFAULT_LABELS: AiSparkLabels = {
  idle: "Ready",
  thinking: "Thinking",
  generating: "Writing",
  done: "Done",
  error: "Couldn't finish",
  announceIdle: "AI is ready",
  announceThinking: "AI is thinking",
  announceGenerating: "AI is writing",
  announceDone: "AI finished",
  announceError: "AI couldn't finish",
};
