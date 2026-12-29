import type { ReactNode } from "react";

export interface WizardSource {
  id: string;
  name: string;
  description?: string;
  count: number;
  unit: string;
  mark?: ReactNode;
}

export interface WizardModel {
  id: string;
  name: string;
  shortName?: string;
  note?: string;
  mark?: ReactNode;
}

export interface WizardOption {
  value: string;
  label: string;
}

export interface WizardGuardrail {
  id: string;
  label: string;
  defaultOn?: boolean;
}

export interface WizardConfig {
  sources: string[];
  modelId: string;
  tone: string;
  guardrails: Record<string, boolean>;
}

export interface WizardCitation {
  sourceId: string;
  title: string;
}

export interface WizardAnswer {
  text: string;
  citations: WizardCitation[];
}

export interface AiSetupWizardLabels {
  setUp: string;
  draft: string;
  live: string;
  steps: [string, string, string];
  stepsShort: [string, string, string];
  sources: string;
  connectedOf: string;
  connect: string;
  connecting: string;
  synced: string;
  retry: string;
  readOnly: string;
  connectAtLeastOne: string;
  syncingSource: string;
  syncingSources: string;
  sourceDocuments: string;
  sourcesDocuments: string;
  model: string;
  tone: string;
  guardrailsOn: string;
  testQuestion: string;
  askPlaceholder: string;
  answersOnlyUseOne: string;
  answersOnlyUseMany: string;
  answeringWith: string;
  answeredIn: string;
  back: string;
  continue: string;
  goLive: string;
  goingLive: string;
  tryAgain: string;
  editSetup: string;
  simulatedNotSent: string;
  simulatedNotLive: string;
  isLive: string;
  liveSubline: string;
  summarySources: string;
  summaryModel: string;
  summaryBehavior: string;
  documents: string;
  stepAnnouncement: string;
  syncedAnnouncement: string;
  answerAnnouncement: string;
  liveAnnouncement: string;
  simulatedSuffix: string;
  ask: string;
  stop: string;
}

export const DEFAULT_LABELS: AiSetupWizardLabels = {
  setUp: "Set up {feature}",
  draft: "Draft",
  live: "Live",
  steps: ["Connect data", "Choose behavior", "Test it"],
  stepsShort: ["Connect", "Behavior", "Test"],
  sources: "Sources",
  connectedOf: "{connected} of {total} connected",
  connect: "Connect",
  connecting: "Connecting…",
  synced: "Synced",
  retry: "Retry",
  readOnly: "Read only. Source permissions apply.",
  connectAtLeastOne: "Connect at least one source",
  syncingSource: "Syncing {count} source",
  syncingSources: "Syncing {count} sources",
  sourceDocuments: "{count} source · {documents} documents",
  sourcesDocuments: "{count} sources · {documents} documents",
  model: "Model",
  tone: "Tone",
  guardrailsOn: "{model} · {tone} · {count} guardrails on",
  testQuestion: "Test question",
  askPlaceholder: "Ask what your team asks every week",
  answersOnlyUseOne: "Answers only use the source you connected. Try one of these:",
  answersOnlyUseMany: "Answers only use the {count} sources you connected. Try one of these:",
  answeringWith: "Answering with {model}",
  answeredIn: "Answered in {seconds}s by {model}",
  back: "Back",
  continue: "Continue",
  goLive: "Go live",
  goingLive: "Going live…",
  tryAgain: "Try again",
  editSetup: "Edit setup",
  simulatedNotSent: "Simulated, nothing is sent",
  simulatedNotLive: "Simulated, nothing went live",
  isLive: "{feature} is live",
  liveSubline: "Agents can now ask questions from any ticket.",
  summarySources: "Sources",
  summaryModel: "Model",
  summaryBehavior: "Behavior",
  documents: "{documents} documents",
  stepAnnouncement: "Step {step} of 3, {label}.",
  syncedAnnouncement: "{name} synced, {count} {unit}.",
  answerAnnouncement: "Answer ready with {count} sources.",
  liveAnnouncement: "{feature} is live.",
  simulatedSuffix: " Simulated, nothing was sent.",
  ask: "Ask",
  stop: "Stop",
};

export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ""));
}

export interface AiSetupWizardProps {
  featureName?: string;
  audience?: string;
  logo?: ReactNode;
  sources?: WizardSource[];
  models?: WizardModel[];
  tones?: WizardOption[];
  guardrails?: WizardGuardrail[];
  suggestions?: string[];
  defaultModelId?: string;
  defaultTone?: string;
  onConnect?: (
    source: WizardSource,
    report: (progress: number) => void,
    signal: AbortSignal,
  ) => Promise<void>;
  onAsk?: (question: string, config: WizardConfig, signal: AbortSignal) => Promise<WizardAnswer>;
  onGoLive?: (config: WizardConfig, signal: AbortSignal) => Promise<void>;
  onStepChange?: (step: number) => void;
  onConfigChange?: (config: WizardConfig) => void;
  autoPlay?: boolean;
  labels?: Partial<AiSetupWizardLabels>;
  className?: string;
}
