import type { CSSProperties, ReactNode } from "react";

export type AiCommandMode = "search" | "ask";

export interface AiCommandItem {
  id: string;
  label: string;
  group?: string;
  icon?: ReactNode;
  meta?: string;
  shortcut?: string;
  keywords?: string[];
  suggested?: boolean;
  /** Keep this item available to search while omitting it from the idle list. */
  searchOnly?: boolean;
  onSelect?: () => void;
}

export interface AiCommandAction {
  id: string;
  label: string;
  meta?: string;
  mark?: ReactNode;
  run?: (signal: AbortSignal) => Promise<string | void>;
  runningLabel?: string;
  doneLabel?: string;
  errorLabel?: string;
  doneMeta?: string;
}

export interface AiCommandSource {
  id: string;
  title: string;
  description?: string;
  mark?: ReactNode;
  href?: string;
}

export interface AiCommandAnswer {
  text?: string;
  sources?: AiCommandSource[];
  actions?: AiCommandAction[];
}

export interface AiCommandAskContext {
  signal: AbortSignal;
  append: (delta: string) => void;
  setSources: (sources: AiCommandSource[]) => void;
}

export type AiCommandAsk = (
  question: string,
  context: AiCommandAskContext,
) => Promise<AiCommandAnswer | void>;

export interface AiCommandModel {
  name: string;
  mark?: ReactNode;
}

export interface AiCommandPlaceholder {
  search?: string;
  ask?: string;
}

export interface AiCommandLabels {
  search: string;
  ask: string;
  searchInput: string;
  searchPlaceholder: string;
  askPlaceholder: string;
  suggested: string;
  pages: string;
  actions: string;
  connectedApps: string;
  suggestedQuestions: string;
  nextSteps: string;
  thinking: string;
  writing: string;
  ready: string;
  reading: (count: number) => string;
  answeredFrom: (count: number) => string;
  answeredStatus: string;
  errorTitle: string;
  errorBody: string;
  retry: string;
  actionFailed: string;
  close: string;
  clear: string;
  modeGroup: string;
  navigateHint: string;
  openHint: string;
  askHint: string;
  backHint: string;
  runHint: string;
  resultsLabel: string;
  questionsLabel: string;
  askAi: string;
  sourcesLabel: string;
  copyAnswer: string;
  copied: string;
  copyAnnouncement: string;
  askAbout: (query: string) => string;
  citationLabel: (index: number, title: string) => string;
  resultsCount: (count: number) => string;
  asked: (question: string) => string;
  answered: (question: string) => string;
  answerReady: (actions: number, summary: string) => string;
  actionRunning: (label: string) => string;
  actionDone: (label: string) => string;
  actionError: (label: string) => string;
  simulated: string;
  simulatedOpen: string;
}

export interface AiCommandProps {
  items?: AiCommandItem[];
  onSelect?: (item: AiCommandItem) => void;
  onAsk?: AiCommandAsk;
  onAction?: (action: AiCommandAction, result: string) => void;
  onSourceSelect?: (source: AiCommandSource) => void;
  suggestedQuestions?: string[];
  model?: AiCommandModel;
  defaultMode?: AiCommandMode;
  defaultQuery?: string;
  onModeChange?: (mode: AiCommandMode) => void;
  onClose?: () => void;
  placeholder?: AiCommandPlaceholder;
  thinkingLabel?: string;
  autoPlay?: boolean;
  hotkey?: boolean;
  height?: number;
  elevated?: boolean;
  className?: string;
  style?: CSSProperties;
  "aria-label"?: string;
  labels?: Partial<AiCommandLabels>;
}
