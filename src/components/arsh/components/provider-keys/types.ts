import type { ReactNode } from "react";

export type ProviderId = "anthropic" | "openai" | "google" | "mistral" | "xai";

export type ProviderKeyStatus = "connected" | "invalid" | "unset";

export interface ProviderKey {
  provider: ProviderId;
  status: ProviderKeyStatus;
  /** Full key. Pass to enable reveal and copy; omit when the server never returns it. */
  value?: string;
  /** Last four characters, used for the masked display when value is absent. */
  last4?: string;
  lastUsedAt?: number;
  checkedAt?: number;
  error?: string;
}

export type KeyTestResult = { ok: true; detail?: string } | { ok: false; error: string };

export interface ProviderKeysLabels {
  addKey?: string;
  saveKey?: string;
  rotate?: string;
  replace?: string;
  cancel?: string;
  undo?: string;
  testing?: string;
  saved?: string;
  rotated?: string;
  connected?: string;
  invalid?: string;
  notSet?: string;
  useSampleKey?: string;
  formatOk?: string;
  testingConnection?: string;
  notUsedYet?: string;
  removedJustNow?: string;
  footer?: string;
}

export interface ProviderKeysProps {
  keys?: ProviderKey[];
  defaultKeys?: ProviderKey[];
  onKeysChange?: (keys: ProviderKey[]) => void;
  providers?: ProviderId[];
  testKey?: (request: {
    provider: ProviderId;
    key?: string;
    signal: AbortSignal;
  }) => Promise<KeyTestResult>;
  onSave?: (provider: ProviderId, key: string, mode: "add" | "rotate") => void;
  onRemove?: (provider: ProviderId) => void;
  onCopy?: (provider: ProviderId) => void;
  revealDuration?: number;
  undoDuration?: number;
  loading?: boolean;
  title?: ReactNode;
  description?: ReactNode;
  footer?: ReactNode | null;
  labels?: ProviderKeysLabels;
  className?: string;
}
