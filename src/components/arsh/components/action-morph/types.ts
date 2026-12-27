import type { ReactNode } from "react";

export interface ActionMorphChoices {
  label: string;
  options: string[];
}

export interface ActionMorphComposer {
  title: string;
  placeholder: string;
  multiline?: boolean;
  choices?: ActionMorphChoices;
  submitLabel: string;
  successLabel: string;
  emptyHint?: string;
}

export interface ActionMorphAction {
  id: string;
  label: string;
  description?: string;
  icon: ReactNode;
  shortcut?: string;
  composer: ActionMorphComposer;
}

export interface ActionMorphSubmission {
  action: ActionMorphAction;
  text: string;
  choice?: string;
}

export type ActionMorphCorner = "end" | "start";

export interface ActionMorphLabels {
  close: string;
  back: string;
  saving: string;
  saveError: string;
  emptySingle: (label: string) => string;
  emptyMultiline: (label: string) => string;
}

export interface ActionMorphProps {
  actions: ActionMorphAction[];
  label?: string;
  onSubmit?: (submission: ActionMorphSubmission) => void | Promise<unknown>;
  corner?: ActionMorphCorner;
  resetAfter?: number;
  className?: string;
  labels?: Partial<ActionMorphLabels>;
}

export type ActionMorphView = "fab" | "menu" | "composer";

export interface ActionMorphDraft {
  text: string;
  choice?: string;
}
