import type { ReactNode } from "react";

export type TrainingStatus = "queued" | "running" | "paused" | "completed" | "failed" | "cancelled";
export type TrainingEventKind = "start" | "checkpoint" | "eval" | "epoch" | "info" | "warning" | "error" | "done";
export interface LossSample { step: number; train?: number; val?: number }
export interface TrainingEvent { id: string; kind: TrainingEventKind; label: string; step?: number }
export interface TrainingMetric { label: string; value: string; hint?: string }

export interface TrainingRunLabels {
  train: string; validation: string; validationShort: string; step: string;
  epoch: string; learningRate: string; elapsed: string; eta: string; of: string;
  queued: string; training: string; starting: string; paused: string; completed: string;
  failed: string; cancelled: string; deployed: string; deploying: string; deploy: string;
  retryDeploy: string; pause: string; resume: string; cancel: string; confirmCancel: string;
  retry: string; runAgain: string; examples: string; waitingCheckpoints: string;
  onHold: string; stopped: string; about: string; copyEndpoint: string; copied: string;
  chartLabel: string; finalTrainLoss: string; validationLoss: string; steps: string;
  duration: string; smoothed: string;
}

export const DEFAULT_LABELS: TrainingRunLabels = {
  train: "Train", validation: "Validation", validationShort: "Val", step: "Step",
  epoch: "Epoch", learningRate: "Learning rate", elapsed: "Elapsed", eta: "ETA", of: "of",
  queued: "Queued", training: "Training", starting: "Starting", paused: "Paused",
  completed: "Completed", failed: "Failed", cancelled: "Cancelled", deployed: "Deployed",
  deploying: "Deploying", deploy: "Deploy", retryDeploy: "Retry deploy", pause: "Pause",
  resume: "Resume", cancel: "Cancel", confirmCancel: "Confirm cancel", retry: "Retry",
  runAgain: "Run again", examples: "examples", waitingCheckpoints: "Waiting for checkpoints",
  onHold: "On hold", stopped: "Stopped", about: "About", copyEndpoint: "Copy endpoint",
  copied: "Copied", chartLabel: "Loss curve", finalTrainLoss: "Train loss",
  validationLoss: "Validation loss", steps: "Steps", duration: "Duration", smoothed: "smoothed",
};

export interface TrainingRunProps {
  status?: TrainingStatus;
  name?: string;
  model?: { name: string; mark?: ReactNode };
  details?: string[];
  dataset?: { name: string; examples?: number; mark?: ReactNode };
  step?: number;
  totalSteps?: number;
  epochs?: number;
  loss?: LossSample[];
  learningRate?: number;
  elapsed?: number;
  eta?: number;
  events?: TrainingEvent[];
  metrics?: TrainingMetric[];
  activity?: string;
  error?: string;
  onPause?: () => void;
  onResume?: () => void;
  onCancel?: () => void;
  onRetry?: () => void;
  onRestart?: () => void;
  onDeploy?: (signal: AbortSignal) => Promise<{ endpoint?: string } | void>;
  notice?: string;
  scenario?: "healthy" | "oom";
  labels?: Partial<TrainingRunLabels>;
  className?: string;
}
