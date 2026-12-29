import type { SuggestFn } from "./types";

const SCRIPTED: Array<[string, string]> = [
  ["Mid-cycle upgrades were ", "charged twice."],
  ["instead of the ", "date the plan changed."],
  ["## Changes\n- ", "Compute proration from `changed_at` so upgrades and downgrades share one helper\n- "],
  ["share one helper\n- ", "Add a regression test for upgrades on the 31st\n\n"],
  ["Tested against ", "the staging ledger and the 31st edge case."],
];

const GENERIC: Array<[RegExp, string]> = [
  [/because\s*$/i, "the current behavior is hard to reason about."],
  [/so that\s*$/i, "reviewers can verify the change quickly."],
  [/thanks\s*$/i, "for taking a look at this."],
  [/please\s*$/i, "let me know if anything looks off."],
  [/\bthe\s*$/i, "change is covered by the new tests."],
  [/\band\s*$/i, "the follow-up is tracked separately."],
];

const VOCAB = [
  "proration", "regression", "invoice", "upgrade", "downgrade", "helper",
  "staging", "ledger", "review", "change", "charged", "credits",
];

function continuation(text: string, scriptedOnly: boolean): string | null {
  for (const [ctx, out] of SCRIPTED) if (text.endsWith(ctx)) return out;
  if (scriptedOnly) return null;
  const partial = text.match(/([A-Za-z]{3,})$/)?.[1];
  if (partial && !text.endsWith(" ")) {
    const word = VOCAB.find((w) => w.startsWith(partial.toLowerCase()) && w !== partial.toLowerCase());
    if (word) return word.slice(partial.length) + " ";
  }
  for (const [re, out] of GENERIC) if (re.test(text)) return out;
  if (text.trim().length >= 12 && /[.!?]\s$/.test(text)) return "This keeps the behavior easy to verify.";
  return null;
}

const sleep = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const t = setTimeout(resolve, ms);
    signal.addEventListener("abort", () => { clearTimeout(t); reject(new Error("aborted")); }, { once: true });
  });

/** Rule-based stand-in for a model: streams continuations in 3–6 word chunks. */
export function createDemoSuggest(options?: { scriptedOnly?: boolean }): SuggestFn {
  const scriptedOnly = options?.scriptedOnly ?? false;
  return (text, signal) => {
    const out = continuation(text, scriptedOnly);
    if (!out && !/\btimeout\b/i.test(text)) return null;
    return (async function* () {
      await sleep(520, signal);
      if (/\btimeout\b/i.test(text)) throw new Error("Simulated suggestion timed out");
      const parts = out!.split(/(?<=\s)/);
      let chunk = "";
      let count = 0;
      for (const part of parts) {
        chunk += part;
        if (part.trim()) count += 1;
        if (count >= 4) { yield chunk; chunk = ""; count = 0; await sleep(90, signal); }
      }
      if (chunk) yield chunk;
    })();
  };
}
