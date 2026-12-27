import type { MascotStatus } from "./pose";

export interface AiMascotLabels {
  status: Record<MascotStatus, string>;
}

export const DEFAULT_LABELS: AiMascotLabels = {
  status: {
    idle: "ready",
    listening: "listening",
    thinking: "thinking",
    writing: "writing",
    done: "done",
    error: "something went wrong",
  },
};
