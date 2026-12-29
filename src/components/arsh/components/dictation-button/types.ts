/** Shared contract for the dictation state machine and recognizer adapters. */

export type DictationStatus =
  | "idle"
  | "starting"
  | "listening"
  | "processing"
  | "denied"
  | "error";

export type DictationErrorCode =
  | "not-allowed"
  | "unsupported"
  | "network"
  | "no-speech"
  | "audio-capture"
  | "aborted"
  | "unknown";

/** Cumulative transcript of the current session. Interim words are guesses. */
export interface DictationTranscript {
  final: string;
  interim: string;
}

/** One scripted phrase for the simulated recognizer. */
export interface DictationPhrase {
  /** Settled text of the phrase. */
  text: string;
  /** Guess shown while the phrase streams, corrected to `text` as it settles. */
  interim?: string;
}

export interface DictationHandlers {
  onTranscript: (transcript: DictationTranscript) => void;
  /** Microphone level, 0 to 1, called at speech rate. */
  onLevel: (level: number) => void;
  /** The recognizer detected the end of an utterance. */
  onSpeechEnd: () => void;
  onError: (code: DictationErrorCode) => void;
}

/**
 * Speech source adapter. Resolve once audio flows, reject with
 * `new DictationError("not-allowed")` on a blocked microphone, and abort
 * through the signal to cancel. `stop()` finalizes and resolves the text.
 */
export type DictationRecognizer = (
  handlers: DictationHandlers,
  signal: AbortSignal,
) => Promise<{ stop: () => Promise<string> }>;

export class DictationError extends Error {
  readonly code: DictationErrorCode;
  constructor(code: DictationErrorCode, message?: string) {
    super(message ?? code);
    this.name = "DictationError";
    this.code = code;
  }
}

export interface UseDictationOptions {
  recognizer?: DictationRecognizer;
  /** Seconds before listening stops and inserts on its own. 0 disables. */
  maxDuration?: number;
  onTranscript?: (transcript: DictationTranscript) => void;
  onCommit?: (text: string) => void;
  onCancel?: () => void;
  onSpeechEnd?: () => void;
  onStatusChange?: (status: DictationStatus, error?: DictationErrorCode) => void;
}

export const ERROR_COPY: Record<DictationErrorCode, { label: string; hint: string }> = {
  "not-allowed": {
    label: "Microphone blocked in site settings",
    hint: "Microphone access is blocked. Allow it in your browser's site settings, then try again.",
  },
  unsupported: {
    label: "Dictation is not supported in this browser",
    hint: "Speech recognition is unavailable here. Try Chrome, Edge or Safari, or type instead.",
  },
  network: {
    label: "Dictation lost its connection",
    hint: "The speech service could not be reached. Check your connection, then try again.",
  },
  "no-speech": {
    label: "No speech was heard",
    hint: "Nothing was picked up. Move closer to the microphone, then try again.",
  },
  "audio-capture": {
    label: "No microphone was found",
    hint: "No audio input device is available. Connect a microphone, then try again.",
  },
  aborted: {
    label: "Dictation was interrupted",
    hint: "The session ended early. Try again when you are ready.",
  },
  unknown: {
    label: "Dictation hit a problem",
    hint: "Something went wrong while listening. Try again.",
  },
};
