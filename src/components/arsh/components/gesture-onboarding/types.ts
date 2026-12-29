export type GestureKind = "swipe" | "hold" | "double-tap" | "pull";

export interface GestureStep {
  /** Stable id, reported to onStepComplete. */
  id: string;
  /** Which built-in practice scene teaches this step. */
  gesture: GestureKind;
  /** Short name in the step list. */
  label: string;
  /** Heading above the prompt. */
  title: string;
  /** Optional supporting line under the title. */
  description?: string;
  /** Instruction shown in the accent color until the gesture is done. */
  prompt: string;
  /** Success word shown with a check once the gesture is done. */
  success: string;
}

/** Consumer photos for the album and post scenes. */
export interface GestureArtwork {
  /** Nine album photos; the middle one is the press-and-hold target. */
  album?: string[];
  /** The double-tap post photo. */
  post?: string;
}

export interface GestureOnboardingLabels {
  skip?: string;
  next?: string;
  finish?: string;
  restart?: string;
  doneTitle?: string;
  doneDescription?: string;
  /** Accessible name of the step list. */
  steps?: string;
}

export const defaultGestureSteps: GestureStep[] = [
  {
    id: "swipe",
    gesture: "swipe",
    label: "Swipe",
    title: "Swipe to archive",
    prompt: "Swipe the unread message left",
    success: "Archived",
  },
  {
    id: "hold",
    gesture: "hold",
    label: "Press and hold",
    title: "Press and hold to peek",
    prompt: "Hold the middle photo until the ring fills",
    success: "Preview open",
  },
  {
    id: "double-tap",
    gesture: "double-tap",
    label: "Double tap",
    title: "Double tap to like",
    prompt: "Tap the photo twice",
    success: "Liked",
  },
  {
    id: "pull",
    gesture: "pull",
    label: "Pull to refresh",
    title: "Pull to refresh",
    prompt: "Pull the list down and let go",
    success: "Up to date",
  },
];

/** Keyboard equivalent appended to each practice target's description. */
export const KEYBOARD_HINT: Record<GestureKind, string> = {
  swipe: "With a keyboard, press the left arrow key.",
  hold: "With a keyboard, hold Space.",
  "double-tap": "With a keyboard, press Enter twice.",
  pull: "With a keyboard, press the down arrow key.",
};

/** Accessible name of each practice surface. */
export const TARGET_LABEL: Record<GestureKind, string> = {
  swipe: "Unread message from Marcus Johnson: Build 2.4 is ready",
  hold: "Middle photo in the album",
  "double-tap": "Photo by Mateo Alvarez, Lisbon, Portugal",
  pull: "Activity list",
};
