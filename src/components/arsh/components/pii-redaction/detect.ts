import type { PiiEntity, PiiMatch, PiiType } from "./types";

export const piiSampleMessage =
  "Hi, this is Sofia Ramirez. I was charged twice for my October 24 order on the card 4539 1488 0343 6467. Could you refund the duplicate $48.00? You can reach me at sofia.ramirez@fastmail.com or +1 415 555 0132.";

export const piiSampleReply =
  "Thanks, [NAME_1]. I can see two charges of $48.00 on [CARD_1] from October 24, and the second one is a duplicate. I have started a refund, which usually lands in 3 to 5 business days. A confirmation is on its way to [EMAIL_1], and we will text [PHONE_1] if we need anything else.";

const TOKEN: Record<PiiType, string> = {
  name: "NAME", email: "EMAIL", phone: "PHONE", card: "CARD",
};

function luhn(digits: string): boolean {
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let d = Number(digits[digits.length - 1 - i]);
    if (i % 2 === 1) { d *= 2; if (d > 9) d -= 9; }
    sum += d;
  }
  return digits.length >= 13 && sum % 10 === 0;
}

function push(out: PiiMatch[], type: PiiType, start: number, end: number) {
  if (end > start) out.push({ type, start, end });
}

/** Baseline detector: emails, Luhn-valid cards, phone numbers and names. */
export function detectPii(text: string, opts?: { names?: string[] }): PiiMatch[] {
  const out: PiiMatch[] = [];
  for (const m of text.matchAll(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g))
    push(out, "email", m.index, m.index + m[0].length);
  for (const m of text.matchAll(/\d(?:[ -]?\d){12,18}/g)) {
    const digits = m[0].replace(/\D/g, "");
    if (digits.length >= 13 && digits.length <= 19 && luhn(digits))
      push(out, "card", m.index, m.index + m[0].length);
  }
  for (const m of text.matchAll(/\+?\d[\d\s().-]{5,}\d/g)) {
    const digits = m[0].replace(/\D/g, "");
    if (digits.length >= 7 && digits.length <= 15)
      push(out, "phone", m.index, m.index + m[0].length);
  }
  for (const name of opts?.names ?? ["Sofia Ramirez"]) {
    if (!name.trim()) continue;
    let i = text.toLowerCase().indexOf(name.toLowerCase());
    while (i >= 0) {
      push(out, "name", i, i + name.length);
      i = text.toLowerCase().indexOf(name.toLowerCase(), i + name.length);
    }
  }
  const intro = /(?:i'?m|i am|this is|my name is)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2})/gi;
  for (const m of text.matchAll(intro)) {
    const name = m[1] ?? "";
    const start = m.index + m[0].length - name.length;
    push(out, "name", start, start + name.length);
  }
  return redactPii(text, out).entities.map(({ type, start, end }) => ({ type, start, end }));
}

/** Swap matches for numbered placeholders; a repeated value keeps its token. */
export function redactPii(text: string, matches: PiiMatch[]) {
  const sorted = [...matches].sort((a, b) => a.start - b.start || b.end - a.end);
  const entities: PiiEntity[] = [];
  const seen = new Map<string, string>();
  const counts = new Map<PiiType, number>();
  let prompt = "";
  let cursor = 0;
  for (const m of sorted) {
    if (m.start < cursor || m.start < 0 || m.end > text.length) continue;
    const value = text.slice(m.start, m.end);
    const key = `${m.type}:${value.toLowerCase()}`;
    let token = seen.get(key);
    if (!token) {
      const n = (counts.get(m.type) ?? 0) + 1;
      counts.set(m.type, n);
      token = `[${TOKEN[m.type]}_${n}]`;
      seen.set(key, token);
    }
    entities.push({ ...m, value, token });
    prompt += text.slice(cursor, m.start) + token;
    cursor = m.end;
  }
  prompt += text.slice(cursor);
  return { prompt, entities };
}

/** Put original values back; unknown tokens are left as they are. */
export function restorePii(reply: string, entities: PiiEntity[]): string {
  let out = reply;
  for (const e of entities) out = out.split(e.token).join(e.value);
  return out;
}
