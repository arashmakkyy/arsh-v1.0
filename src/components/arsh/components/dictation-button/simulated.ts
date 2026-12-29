import {
  DictationError,
  type DictationPhrase,
  type DictationRecognizer,
} from "./types";

export interface SimulatedRecognizerOptions {
  scripts?: DictationPhrase[][];
  /** Reject every start, like a blocked microphone. */
  deny?: boolean;
  startDelay?: number;
  finalizeDelay?: number;
  wordInterval?: number;
}

const DEFAULT_SCRIPTS: DictationPhrase[][] = [
  [
    { text: "Draft a reply to Priya" },
    { text: "saying the Q4 pricing review", interim: "saying the cue for pricing review" },
    { text: "moves to Thursday at 2 PM," },
    { text: "and ask her to bring" },
    { text: "the churn numbers from Stripe." },
  ],
  [
    { text: "Summarize the open Linear issues", interim: "Summarize the open linear issues" },
    { text: "tagged billing, group them by customer," },
    {
      text: "and flag anything that blocks the October 31 release.",
      interim: "and flag anything that blocks the October 30 first release.",
    },
  ],
  [
    { text: "Rewrite this onboarding email", interim: "Rewrite this on boarding email" },
    { text: "so it's shorter and warmer." },
    { text: "Keep the 14-day trial" },
    { text: "and the link to the setup guide." },
  ],
];

/**
 * Scripted speech with interim corrections and speech-like levels.
 * Never touches the microphone; safe for demos and docs.
 */
export function createSimulatedRecognizer(
  options: SimulatedRecognizerOptions = {},
): DictationRecognizer {
  const scripts = options.scripts?.length ? options.scripts : DEFAULT_SCRIPTS;
  const startDelay = options.startDelay ?? 380;
  const finalizeDelay = options.finalizeDelay ?? 650;
  const wordInterval = options.wordInterval ?? 215;
  let scriptIndex = 0;

  return (handlers, signal) =>
    new Promise((resolve, reject) => {
      const timers: ReturnType<typeof setTimeout>[] = [];
      let levelTimer: ReturnType<typeof setInterval> | undefined;
      let settled = "";
      let current = "";
      let level = 0;
      let speaking = false;
      const later = (fn: () => void, ms: number) => {
        timers.push(setTimeout(fn, ms));
      };
      const cleanup = () => {
        timers.forEach(clearTimeout);
        if (levelTimer) clearInterval(levelTimer);
      };
      const emit = () =>
        handlers.onTranscript({ final: settled, interim: current });

      signal.addEventListener("abort", cleanup, { once: true });

      if (options.deny) {
        later(() => reject(new DictationError("not-allowed")), 460);
        return;
      }

      const phrases = scripts[scriptIndex % scripts.length] ?? [];
      scriptIndex += 1;

      later(() => {
        if (signal.aborted) return;
        resolve({
          stop: () =>
            new Promise<string>((done) => {
              speaking = false;
              later(() => {
                cleanup();
                const text = [settled, current.replace(/\s+/g, " ").trim()]
                  .filter(Boolean)
                  .join(" ")
                  .trim();
                // A stopped session settles on the corrected wording.
                done(text === "" ? settled : correctTail(phrases, settled, text));
              }, finalizeDelay);
            }),
        });

        levelTimer = setInterval(() => {
          const target = speaking ? 0.35 + Math.random() * 0.65 : 0.04;
          level += (target - level) * (speaking ? 0.55 : 0.18);
          handlers.onLevel(Math.min(1, level));
        }, 50);

        let at = 420;
        phrases.forEach((phrase, pi) => {
          const guess = (phrase.interim ?? phrase.text).split(/\s+/).filter(Boolean);
          guess.forEach((_, wi) => {
            later(() => {
              speaking = true;
              current = guess.slice(0, wi + 1).join(" ");
              emit();
            }, at + wi * wordInterval);
          });
          at += guess.length * wordInterval;
          later(() => {
            speaking = false;
            settled = settled ? `${settled} ${phrase.text}` : phrase.text;
            current = "";
            emit();
            if (pi === phrases.length - 1) {
              later(() => handlers.onSpeechEnd(), 500);
            }
          }, at + 320);
          at += 560;
        });
      }, startDelay);
    });
}

/** When stopping mid-phrase, prefer the phrase's settled wording. */
function correctTail(phrases: DictationPhrase[], settled: string, text: string): string {
  const full = phrases.map((p) => p.text).join(" ");
  if (full.startsWith(text)) return text;
  const spoken = text.split(/\s+/).length;
  const corrected = full.split(/\s+/).slice(0, spoken).join(" ");
  return corrected.startsWith(settled) ? corrected : text;
}
