import type { ReactNode } from "react";

export type AiTranslateLanguageCode = "en" | "de" | "fr" | "es" | "ja" | "pt";

export interface AiTranslateRequest {
  text: string;
  from: AiTranslateLanguageCode;
  to: AiTranslateLanguageCode;
  signal: AbortSignal;
}

export interface AiTranslateLabels {
  detected: string;
  writtenIn: string;
  translate: string;
  translateTo: string;
  original: string;
  translation: string;
  showOriginal: string;
  showTranslation: string;
  translatingTo: (language: string) => string;
  translatedFrom: (language: string) => string;
  showingOriginal: string;
  couldntTranslate: string;
  retry: string;
  simulated: string;
  announceTranslated: (from: string, to: string) => string;
  announceOriginal: (language: string) => string;
}

export const DEFAULT_LABELS: AiTranslateLabels = {
  detected: "Detected",
  writtenIn: "Written in",
  translate: "Translate",
  translateTo: "Translate to",
  original: "Original",
  translation: "Translation",
  showOriginal: "Show original",
  showTranslation: "Show translation",
  translatingTo: language => `Translating to ${language}`,
  translatedFrom: language => `Translated from ${language}`,
  showingOriginal: "Showing original",
  couldntTranslate: "Couldn't translate",
  retry: "Retry",
  simulated: "Simulated, nothing was sent",
  announceTranslated: (from, to) => `Translated from ${from} to ${to}`,
  announceOriginal: language => `Showing the original ${language}`,
};

export interface AiTranslateProps {
  text?: string;
  sourceLanguage?: AiTranslateLanguageCode;
  languages?: AiTranslateLanguageCode[];
  value?: AiTranslateLanguageCode;
  defaultValue?: AiTranslateLanguageCode;
  onValueChange?: (language: AiTranslateLanguageCode) => void;
  translate?: (request: AiTranslateRequest) => Promise<string> | AsyncIterable<string>;
  translations?: Partial<Record<AiTranslateLanguageCode, string>>;
  onTranslate?: (result: { from: AiTranslateLanguageCode; to: AiTranslateLanguageCode; text: string }) => void;
  onError?: (error: Error, request: { from: AiTranslateLanguageCode; to: AiTranslateLanguageCode }) => void;
  author?: { name: string; role?: string; avatar?: string } | null;
  timestamp?: string;
  model?: { name: string; mark?: ReactNode };
  autoPlay?: boolean;
  simulated?: boolean;
  labels?: Partial<AiTranslateLabels>;
  className?: string;
}
