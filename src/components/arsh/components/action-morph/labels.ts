import type { ActionMorphLabels } from "./types";

export const DEFAULT_LABELS: ActionMorphLabels = {
  close: "Close",
  back: "Back to actions",
  saving: "Saving",
  saveError: "Couldn’t save. Try again.",
  emptySingle: (label) => `Give the ${label.toLowerCase()} a title`,
  emptyMultiline: (label) => `The ${label.toLowerCase()} is empty`,
};
