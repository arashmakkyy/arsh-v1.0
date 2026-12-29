import type { CubeStatus } from "./pose";

export interface CubeMascotLabels {
  status: Record<CubeStatus, string>;
}

export const DEFAULT_LABELS: CubeMascotLabels = {
  status: {
    idle: "ready",
    thinking: "thinking",
    writing: "writing",
    done: "done",
    error: "something went wrong",
  },
};
