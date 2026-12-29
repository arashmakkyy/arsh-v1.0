export interface ToneWord {
  text: string;
  /** Global word index across the whole message. */
  index: number;
}

export interface ToneSentence {
  text: string;
  words: ToneWord[];
}

export interface ToneLine {
  sentences: ToneSentence[];
}

export interface ToneParagraph {
  lines: ToneLine[];
}

export function countWords(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

function splitSentences(line: string): string[] {
  const guarded = line
    .replace(/(\d)\.(\d)/g, "$1\u0001$2")
    .replace(/\b(Ms|Mr|Mrs|Dr)\./g, "$1\u0001");
  const parts = guarded.match(/[^.!?]+[.!?]+["')\]]*\s*|[^.!?]+$/g);
  return (parts ?? [guarded]).map((part) => part.replace(/\u0001/g, ".").trim()).filter(Boolean);
}

/** Parse plain text into paragraphs, lines and sentences with global word indices. */
export function parseToneText(text: string): ToneParagraph[] {
  let index = 0;
  return text.split(/\n\s*\n/).map((paragraph) => ({
    lines: paragraph.split("\n").map((line) => ({
      sentences: splitSentences(line.trim()).map((sentence) => ({
        text: sentence,
        words: sentence.split(/\s+/).filter(Boolean).map((word) => ({ text: word, index: index++ })),
      })),
    })),
  }));
}

function normalize(word: string): string {
  return word.toLowerCase().replace(/[^a-z0-9$]/g, "");
}

/**
 * Word-level diff against the original: returns the set of word indices in
 * `current` that are new or changed (longest-common-subsequence alignment).
 */
export function changedWordIndices(original: string, current: string): Set<number> {
  const a = original.split(/\s+/).filter(Boolean).map(normalize);
  const b = current.split(/\s+/).filter(Boolean);
  const bn = b.map(normalize);
  const rows = a.length + 1;
  const cols = b.length + 1;
  const table = new Uint16Array(rows * cols);
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      table[i * cols + j] = a[i] === bn[j]
        ? (table[(i + 1) * cols + j + 1] ?? 0) + 1
        : Math.max(table[(i + 1) * cols + j] ?? 0, table[i * cols + j + 1] ?? 0);
    }
  }
  const changed = new Set<number>();
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === bn[j]) { i++; j++; }
    else if ((table[(i + 1) * cols + j] ?? 0) >= (table[i * cols + j + 1] ?? 0)) i++;
    else { changed.add(j); j++; }
  }
  while (j < b.length) changed.add(j++);
  return changed;
}

/** Sentence texts of a message, flattened in reading order. */
export function sentenceTexts(text: string): string[] {
  return parseToneText(text).flatMap((p) => p.lines.flatMap((l) => l.sentences.map((s) => s.text)));
}
