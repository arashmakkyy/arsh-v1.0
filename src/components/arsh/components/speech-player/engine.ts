import type { SpeechAudio, SpeechRequest, SpeechTiming, SpeechVoice } from "./types";

export const SAMPLE_TEXT =
  "Your flight to Lisbon leaves Thursday at 7:40 from Zurich, gate A54. Check-in closes at 7:00.\n\nI added your flight and hotel confirmation to the calendar.";

export const DEFAULT_VOICES: SpeechVoice[] = [
  { id: "ava", name: "Ava", description: "Warm and conversational" },
  { id: "leo", name: "Leo", description: "Calm, lower register" },
  { id: "maya", name: "Maya", description: "Bright and quick" },
  { id: "noah", name: "Noah", description: "Steady narrator" },
];

const VOICE_PACE: Record<string, number> = {
  ava: 1,
  leo: 1.08,
  maya: 0.92,
  noah: 1.04,
};

export function voicePace(voice: SpeechVoice): number {
  const known = VOICE_PACE[voice.id];
  if (known) return known;
  let hash = 0;
  for (const ch of voice.id) hash = (hash * 31 + ch.charCodeAt(0)) % 997;
  return 0.94 + (hash % 13) / 100;
}

export function splitParagraphs(text: string): string[][] {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim().split(/\s+/).filter(Boolean))
    .filter((p) => p.length > 0);
}

export function estimateSpeechTimings(text: string, pace = 1): SpeechTiming[] {
  const words = splitParagraphs(text).flat();
  const timings: SpeechTiming[] = [];
  let cursor = 0;
  words.forEach((word, i) => {
    const letters = word.replace(/[^\p{L}\p{N}]/gu, "").length;
    let dur = (215 + letters * 36) * pace;
    if (/[.!?]$/.test(word)) dur += 260 * pace;
    else if (/[,;:]$/.test(word)) dur += 130 * pace;
    if (i === words.length - 1) dur = Math.max(dur - 200 * pace, 240);
    timings.push({ start: Math.round(cursor), end: Math.round(cursor + dur) });
    cursor += dur;
  });
  return timings;
}

export function fitTimings(timings: SpeechTiming[], durationMs: number): SpeechTiming[] {
  if (!timings.length || durationMs <= 0) return timings;
  const last = timings[timings.length - 1]?.end ?? 0;
  if (!last) return timings;
  const scale = durationMs / last;
  return timings.map((t) => ({
    start: Math.round(t.start * scale),
    end: Math.round(t.end * scale),
  }));
}

export function timingsDuration(timings: SpeechTiming[]): number {
  return timings[timings.length - 1]?.end ?? 0;
}

export function wordAtTime(timings: SpeechTiming[], time: number): number {
  if (!timings.length) return -1;
  let lo = 0;
  let hi = timings.length - 1;
  let found = 0;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if ((timings[mid]?.start ?? Infinity) <= time) {
      found = mid;
      lo = mid + 1;
    } else hi = mid - 1;
  }
  return found;
}

export function formatTime(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

export async function simulateSpeech(
  request: SpeechRequest,
  options: { delay?: number; fail?: boolean } = {},
): Promise<SpeechAudio> {
  const delay = options.delay ?? 640;
  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, delay);
    request.signal.addEventListener(
      "abort",
      () => {
        clearTimeout(timer);
        reject(new DOMException("Aborted", "AbortError"));
      },
      { once: true },
    );
  });
  if (options.fail) {
    throw new Error(`${request.voice.name} timed out. Simulated, nothing was sent.`);
  }
  const timings = estimateSpeechTimings(request.text, voicePace(request.voice));
  return { timings, duration: timingsDuration(timings) };
}

export interface LoadedSpeech {
  timings: SpeechTiming[];
  duration: number;
  src?: string;
}

export async function loadSpeech(
  text: string,
  voice: SpeechVoice,
  signal: AbortSignal,
  synthesize?: (request: SpeechRequest) => Promise<SpeechAudio>,
): Promise<LoadedSpeech> {
  const request = { text, voice, signal };
  const result = synthesize ? await synthesize(request) : await simulateSpeech(request);
  let timings = result.timings?.length
    ? result.timings
    : estimateSpeechTimings(text, voicePace(voice));
  const duration = result.duration ?? timingsDuration(timings);
  if (!result.timings?.length && result.duration) timings = fitTimings(timings, duration);
  return { timings, duration, src: result.src };
}
