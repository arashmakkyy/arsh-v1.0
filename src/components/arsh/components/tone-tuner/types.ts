export type ToneLevel = 0 | 1 | 2;
export type ToneVoice = "neutral" | "friendly" | "confident" | "empathetic";

export interface ToneSettings {
  formality: ToneLevel;
  detail: ToneLevel;
  voice: ToneVoice;
}

export interface TonePreset {
  voice: Exclude<ToneVoice, "neutral">;
  label: string;
  formality: ToneLevel;
  detail: ToneLevel;
}

export interface ToneRewriteRequest {
  text: string;
  formality: ToneLevel;
  detail: ToneLevel;
  voice: ToneVoice;
  instructions: string;
}

export interface ToneRecipient {
  name: string;
  avatar?: string;
  subject?: string;
}

export interface ToneTunerLabels {
  voiceGroup: string;
  formality: string;
  detail: string;
  formalityLevels: [string, string, string];
  detailLevels: [string, string, string];
  changed: string;
  words: string;
  changes: string;
  highlightChanges: string;
  copy: string;
  copied: string;
  copyFailed: string;
  originalDraft: string;
  rewriting: string;
  rewritten: string;
  couldntRewrite: string;
  retry: string;
  voiceSuffix: string;
  simulatedNote: string;
  showingOriginal: string;
}

export const DEFAULT_LABELS: ToneTunerLabels = {
  voiceGroup: "Voice",
  formality: "Formality",
  detail: "Detail",
  formalityLevels: ["Casual", "Neutral", "Formal"],
  detailLevels: ["Concise", "Balanced", "Detailed"],
  changed: "changed",
  words: "words",
  changes: "Changes",
  highlightChanges: "Highlight changes",
  copy: "Copy",
  copied: "Copied",
  copyFailed: "Failed",
  originalDraft: "Original draft",
  rewriting: "Rewriting with {model}",
  rewritten: "Rewritten",
  couldntRewrite: "Couldn't rewrite",
  retry: "Retry",
  voiceSuffix: "voice",
  simulatedNote: "Simulated, nothing was sent.",
  showingOriginal: "Showing the original draft.",
};

export interface ToneTunerProps {
  text?: string;
  rewrite?: (request: ToneRewriteRequest, signal: AbortSignal) => Promise<string>;
  value?: ToneSettings;
  defaultValue?: ToneSettings;
  onValueChange?: (value: ToneSettings) => void;
  onRewrite?: (text: string, value: ToneSettings) => void;
  onCopy?: (text: string) => void;
  recipient?: ToneRecipient;
  model?: string;
  presets?: TonePreset[];
  debounceMs?: number;
  showChanges?: boolean;
  defaultShowChanges?: boolean;
  onShowChangesChange?: (show: boolean) => void;
  autoPlay?: boolean;
  labels?: Partial<ToneTunerLabels>;
  className?: string;
}
