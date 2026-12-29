import type { TonePreset, ToneRewriteRequest, ToneSettings } from "./types";

export const toneTunerDefaultPresets: TonePreset[] = [
  { voice: "friendly", label: "Friendly", formality: 0, detail: 1 },
  { voice: "confident", label: "Confident", formality: 1, detail: 0 },
  { voice: "empathetic", label: "Empathetic", formality: 1, detail: 2 },
];

const GREETING = ["Hi Sofia,", "Hello Sofia,", "Dear Ms. Ramirez,"];
const SIGN_OFF = ["Cheers,\nJordan", "Best,\nJordan", "Kind regards,\nJordan Reyes, Billing support"];

/** Opening sentences per voice, indexed by formality. */
const OPENING: Record<ToneSettings["voice"], [string, string, string]> = {
  neutral: [
    "Thanks for flagging the double charge on your October invoice.",
    "Thank you for reporting the duplicate charge on your October invoice.",
    "Thank you for bringing the duplicate charge on invoice INV-20481 to our attention.",
  ],
  friendly: [
    "Thanks so much for the heads up about the double charge, and sorry for the hassle!",
    "Thanks for letting us know about the double charge, and sorry for the hassle.",
    "Thank you kindly for letting us know about the duplicate charge on invoice INV-20481.",
  ],
  confident: [
    "Good catch on the double charge. It's already sorted.",
    "You were right about the duplicate charge, and it is already resolved.",
    "We have confirmed the duplicate charge on invoice INV-20481 and resolved it in full.",
  ],
  empathetic: [
    "I'm really sorry you got charged twice. That's stressful, especially at month end.",
    "I'm sorry you were charged twice. I know how disruptive that is at month end.",
    "Please accept our apologies for the duplicate charge. We understand how disruptive this is at month end.",
  ],
};

/** Refund sentence per formality, indexed by detail. */
const REFUND: [string, string, string][] = [
  [
    "We've refunded the extra $1,240.",
    "We've refunded the extra $1,240, so it should land on your card in 5 to 10 business days.",
    "We've refunded the extra $1,240, so it should land on your card in 5 to 10 business days.",
  ],
  [
    "We have refunded the extra $1,240.00.",
    "We have refunded the extra $1,240.00, and it should reach your card within 5 to 10 business days.",
    "We have refunded the extra $1,240.00, and it should reach your card within 5 to 10 business days.",
  ],
  [
    "A full refund of $1,240.00 has been issued to your card ending 4417.",
    "A full refund of $1,240.00 has been issued to your card ending 4417 and should appear on your statement within 5 to 10 business days.",
    "A full refund of $1,240.00 has been issued to your card ending 4417 and should appear on your statement within 5 to 10 business days.",
  ],
];

const CAUSE = [
  "A payment retry fired twice after a timeout, and we've added a check so it can't happen again.",
  "A payment retry ran twice after a timeout, and we have added a safeguard so it cannot happen again.",
  "The cause was a payment retry that ran twice following a timeout; we have since added a safeguard to prevent any recurrence.",
];

/** Closing sentence per voice, indexed by formality. */
const CLOSING: Record<ToneSettings["voice"], [string, string, string]> = {
  neutral: [
    "Let me know if anything else looks off.",
    "Let me know if anything else looks wrong.",
    "Please let us know if you notice any further discrepancies.",
  ],
  friendly: [
    "Shout if anything else looks off, happy to help!",
    "Just reply here if anything else looks off. Happy to help.",
    "Please do reply if anything else looks amiss; we are always happy to help.",
  ],
  confident: [
    "You're all set.",
    "No action is needed on your side.",
    "No further action is required on your part.",
  ],
  empathetic: [
    "If it caused any trouble on your end, tell me and I'll make it right.",
    "If this caused any trouble on your end, reply here and I will make it right.",
    "Should this have caused any difficulty on your side, please reply and we will make it right.",
  ],
};

export function composeToneSample({ formality, detail, voice }: ToneSettings): string {
  const body = [OPENING[voice][formality], REFUND[formality]?.[detail] ?? ""];
  if (detail === 2) body.push(CAUSE[formality] ?? "");
  return [GREETING[formality], body.join(" "), CLOSING[voice][formality], SIGN_OFF[formality]].join("\n\n");
}

export const toneTunerSampleText = composeToneSample({ formality: 1, detail: 1, voice: "neutral" });

const FORMALITY_WORDS = ["casual", "neutral", "formal"];
const DETAIL_WORDS = ["concise", "balanced", "detailed"];

export function toneInstructions({ formality, detail, voice }: ToneSettings): string {
  return [
    `Rewrite the message in a ${voice} voice, ${FORMALITY_WORDS[formality]} in formality and ${DETAIL_WORDS[detail]} in detail.`,
    "Keep every fact, number and name exactly as written.",
    "Return plain text only, keeping the same paragraph breaks.",
  ].join(" ");
}

/** Simulated rewrite of the sample billing reply. */
export async function simulateToneRewrite(
  request: ToneRewriteRequest,
  signal?: AbortSignal,
): Promise<string> {
  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, 620);
    signal?.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    }, { once: true });
  });
  return composeToneSample(request);
}
