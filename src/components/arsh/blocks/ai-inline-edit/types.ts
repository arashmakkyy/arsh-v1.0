export interface EditorDocument {
  title: string;
  paragraphs: string[];
}

export interface QuickAction {
  id: string;
  label: string;
  instruction: string;
}

export interface EditRequest {
  /** The selected text being replaced. */
  text: string;
  instruction: string;
  actionId?: string;
  /** Text before and after the selection in the same paragraph. */
  before: string;
  after: string;
  paragraphIndex: number;
}

export interface CompletionRequest {
  /** Paragraph text up to the caret. */
  text: string;
  paragraphIndex: number;
  title: string;
}

export interface AiInlineEditLabels {
  saved: string;
  saving: string;
  undo: string;
  redo: string;
  askAi: string;
  promptPlaceholder: string;
  promptLabel: string;
  quickEdits: string;
  choose: string;
  run: string;
  stop: string;
  rejectAll: string;
  acceptAll: string;
  acceptChange: string;
  rejectChange: string;
  noChanges: string;
  close: string;
  applied: string;
  undoApplied: string;
  tryAgain: string;
  editFailed: string;
  hintIdle: string;
  hintReview: string;
  hintGhost: string;
  words: string;
  editorLabel: string;
  dialogLabel: string;
  toolbarLabel: string;
  changeTo: string;
}

export interface AiInlineEditProps {
  defaultDocument?: EditorDocument;
  onRequestEdit?: (
    request: EditRequest,
    signal: AbortSignal,
  ) => AsyncIterable<string> | Promise<string>;
  onSuggest?: (request: CompletionRequest, signal: AbortSignal) => Promise<string | null>;
  actions?: QuickAction[];
  onChange?: (document: EditorDocument) => void;
  author?: { name: string; photo?: string };
  labels?: Partial<AiInlineEditLabels>;
  className?: string;
}
