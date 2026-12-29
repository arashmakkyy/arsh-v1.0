import {
  DictationError,
  type DictationErrorCode,
  type DictationRecognizer,
} from "./types";

export interface WebSpeechRecognizerOptions {
  lang?: string;
  /** Also open the microphone for waveform levels. Default true. */
  levels?: boolean;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: SpeechResultEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  onspeechend: (() => void) | null;
}
interface SpeechResultEventLike {
  resultIndex: number;
  results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }>;
}

const WEB_ERRORS: Record<string, DictationErrorCode> = {
  "not-allowed": "not-allowed",
  "service-not-allowed": "not-allowed",
  network: "network",
  "no-speech": "no-speech",
  "audio-capture": "audio-capture",
  aborted: "aborted",
};

/**
 * Browser SpeechRecognition (Chrome, Edge, Safari) with levels from
 * getUserMedia and an AnalyserNode. Rejects with "unsupported" where missing.
 */
export function createWebSpeechRecognizer(
  options: WebSpeechRecognizerOptions = {},
): DictationRecognizer {
  return async (handlers, signal) => {
    const w = window as unknown as Record<string, unknown>;
    const Ctor = (w.SpeechRecognition ?? w.webkitSpeechRecognition) as
      | (new () => SpeechRecognitionLike)
      | undefined;
    if (!Ctor) throw new DictationError("unsupported");

    const recognition = new Ctor();
    recognition.lang = options.lang ?? "en-US";
    recognition.continuous = true;
    recognition.interimResults = true;

    let final = "";
    let stream: MediaStream | undefined;
    let audio: AudioContext | undefined;
    let raf = 0;
    let ended: (() => void) | undefined;

    const release = () => {
      cancelAnimationFrame(raf);
      stream?.getTracks().forEach((t) => t.stop());
      void audio?.close().catch(() => undefined);
    };

    if (options.levels !== false && navigator.mediaDevices?.getUserMedia) {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch {
        throw new DictationError("not-allowed");
      }
      audio = new AudioContext();
      const analyser = audio.createAnalyser();
      analyser.fftSize = 512;
      audio.createMediaStreamSource(stream).connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);
      const tick = () => {
        analyser.getByteTimeDomainData(data);
        let peak = 0;
        for (const v of data) peak = Math.max(peak, Math.abs(v - 128) / 128);
        handlers.onLevel(Math.min(1, peak * 1.6));
        raf = requestAnimationFrame(tick);
      };
      tick();
    }

    recognition.onresult = (event) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        if (!result) continue;
        if (result.isFinal) final = `${final} ${result[0].transcript.trim()}`.trim();
        else interim += result[0].transcript;
      }
      handlers.onTranscript({ final, interim: interim.trim() });
    };
    recognition.onspeechend = () => handlers.onSpeechEnd();
    recognition.onerror = (event) => {
      const code = WEB_ERRORS[event.error] ?? "unknown";
      if (code !== "aborted") handlers.onError(code);
    };
    recognition.onend = () => ended?.();

    signal.addEventListener(
      "abort",
      () => {
        recognition.abort();
        release();
      },
      { once: true },
    );

    try {
      recognition.start();
    } catch {
      release();
      throw new DictationError("unknown");
    }

    return {
      stop: () =>
        new Promise<string>((resolve) => {
          ended = () => {
            release();
            resolve(final.trim());
          };
          recognition.stop();
          setTimeout(() => ended?.(), 2500);
        }),
    };
  };
}

