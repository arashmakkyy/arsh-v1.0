import type { CSSProperties } from "react";

export interface ModelTrainingLabels {
  training?: string;
  heldOut?: string;
  unit?: string;
  input?: string;
  hidden?: string;
  output?: string;
  loss?: string;
  epoch?: string;
  evaluation?: string;
  waiting?: string;
  running?: string;
  passed?: string;
  noBatch?: string;
}

export interface ModelTrainingProps {
  classes?: string[];
  inputs?: number;
  hidden?: number[];
  samples?: number;
  heldOutSamples?: number;
  batchSize?: number;
  epochs?: number;
  lossFrom?: number;
  lossTo?: number;
  accuracy?: number;
  target?: number;
  labels?: ModelTrainingLabels;
  steps?: string[];
  defaultStep?: number;
  caption?: boolean;
  controls?: boolean;
  speed?: number;
  paused?: boolean;
  accent?: string;
  label?: string;
  className?: string;
  style?: CSSProperties;
}

export interface ResolvedLabels {
  training: string;
  heldOut: string;
  unit: string;
  input: string;
  hidden: string;
  output: string;
  loss: string;
  epoch: string;
  evaluation: string;
  waiting: string;
  running: string;
  passed: string;
  noBatch: string;
}

export const DEFAULT_LABELS: ResolvedLabels = {
  training: "Training set",
  heldOut: "Held-out set",
  unit: "reviews",
  input: "Input",
  hidden: "Hidden",
  output: "Output",
  loss: "Loss",
  epoch: "Epoch",
  evaluation: "Evaluation",
  waiting: "Waiting",
  running: "Running",
  passed: "Passed",
  noBatch: "Waiting for a batch",
};

export const DEFAULT_STEPS = ["Batch", "Forward pass", "Backprop", "Epochs", "Evaluate"];

export interface ResolvedConfig {
  classes: [string, string];
  layers: number[];
  samples: number;
  heldOutSamples: number;
  batchSize: number;
  epochs: number;
  lossFrom: number;
  lossTo: number;
  accuracy: number;
  target: number;
  labels: ResolvedLabels;
  steps: string[];
}

const clampInt = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, Math.round(v) || lo));

export function resolveConfig(p: ModelTrainingProps): ResolvedConfig {
  const classes = p.classes?.length ? p.classes : ["Positive", "Negative"];
  const hidden = p.hidden?.length ? p.hidden.slice(0, 2) : [4, 4];
  while (hidden.length < 2) hidden.push(4);
  return {
    classes: [classes[0] ?? "Positive", classes[1] ?? "Negative"],
    layers: [
      clampInt(p.inputs ?? 3, 2, 5),
      clampInt(hidden[0] ?? 4, 2, 6),
      clampInt(hidden[1] ?? 4, 2, 6),
      2,
    ],
    samples: p.samples ?? 12800,
    heldOutSamples: p.heldOutSamples ?? 1600,
    batchSize: p.batchSize ?? 32,
    epochs: Math.max(1, Math.round(p.epochs ?? 12)),
    lossFrom: p.lossFrom ?? 0.69,
    lossTo: p.lossTo ?? 0.08,
    accuracy: p.accuracy ?? 94.2,
    target: p.target ?? 90,
    labels: { ...DEFAULT_LABELS, ...p.labels },
    steps: p.steps?.length === 5 ? p.steps : DEFAULT_STEPS,
  };
}

export function captionFor(stage: number, c: ResolvedConfig): string {
  const { labels } = c;
  switch (stage) {
    case 0:
      return `A batch of ${c.batchSize} labeled ${labels.unit} leaves the ${labels.training.toLowerCase()}. Each feature feeds one input.`;
    case 1:
      return "Signals flow forward through each layer and the network guesses a label.";
    case 2:
      return "The error flows backward and nudges every weight, strengthening the connections that helped.";
    case 3:
      return `Batch after batch for ${c.epochs} epochs, the loss falls from ${c.lossFrom.toFixed(2)} to ${c.lossTo.toFixed(2)}.`;
    default:
      return `The ${labels.heldOut.toLowerCase()} was never trained on. It scores ${c.accuracy.toFixed(1)}%, above the ${c.target}% target, so the model passes.`;
  }
}

export function describeRun(c: ResolvedConfig): string {
  return (
    `Model training. Batches of ${c.batchSize} labeled ${c.labels.unit} feed a small neural network ` +
    `that predicts ${c.classes[0]} or ${c.classes[1]}. Signals flow forward, the error flows back and ` +
    `strengthens the useful connections, and over ${c.epochs} epochs the loss falls from ` +
    `${c.lossFrom.toFixed(2)} to ${c.lossTo.toFixed(2)}. The held-out set then scores ` +
    `${c.accuracy.toFixed(1)}%, above the ${c.target}% target, so the evaluation passes.`
  );
}
