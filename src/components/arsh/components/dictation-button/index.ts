export { DictationButton, type DictationButtonProps } from "./dictation-button";
export { DictationControl, type DictationControlProps } from "./control";
export { useDictation, type Dictation } from "./use-dictation";
export {
  createSimulatedRecognizer,
  createWebSpeechRecognizer,
  type SimulatedRecognizerOptions,
  type WebSpeechRecognizerOptions,
} from "./recognizers";
export {
  DictationError,
  type DictationErrorCode,
  type DictationHandlers,
  type DictationPhrase,
  type DictationRecognizer,
  type DictationStatus,
  type DictationTranscript,
  type UseDictationOptions,
} from "./types";
