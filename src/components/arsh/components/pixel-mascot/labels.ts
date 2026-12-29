export type PixelMascotStatus = "idle" | "thinking" | "writing" | "done" | "error";

export interface PixelMascotLabels {
  status: Record<PixelMascotStatus, string>;
}

export const DEFAULT_LABELS: PixelMascotLabels = {
  status: {
    idle: "is ready",
    thinking: "is thinking",
    writing: "is writing",
    done: "is done",
    error: "ran into an error",
  },
};
