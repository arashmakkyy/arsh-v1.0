import type { ManifestoScrollLabels, ManifestoSignatory } from "./types";

export const DEFAULT_SENTENCES: string[] = [
  "We make tools for people who *make things.*",
  "Fewer features, more *craft.*",
  "Software should feel *quiet,* fast and honest.",
  "If it doesn’t help you *think,* it doesn’t ship.",
];

export const DEFAULT_SIGNATORY: ManifestoSignatory = {
  name: "Nora Lindqvist",
  role: "Cofounder, Fieldnote",
};

export const DEFAULT_LABELS: ManifestoScrollLabels = {
  region: "Manifesto",
  scrollRegion: "Manifesto, scroll to read",
  signed: "Signed",
};

export interface ParsedWord {
  text: string;
  accent: boolean;
  /** Global word index in reading order. */
  index: number;
  /** Index within its sentence, for the lock stagger. */
  sentenceIndex: number;
}

export interface ParsedSentence {
  words: ParsedWord[];
  /** Global index of the sentence's last word. */
  endIndex: number;
}

/** Split sentences into words, marking asterisk-wrapped phrases as accent. */
export function parseSentences(sentences: string[]): ParsedSentence[] {
  let index = 0;
  return sentences.map((sentence) => {
    const words: ParsedWord[] = [];
    let accent = false;
    for (const token of sentence.split(/\s+/).filter(Boolean)) {
      let text = token;
      if (text.startsWith("*")) {
        accent = true;
        text = text.slice(1);
      }
      let closes = false;
      if (text.endsWith("*")) {
        closes = true;
        text = text.slice(0, -1);
      }
      if (text) {
        words.push({ text, accent, index, sentenceIndex: words.length });
        index += 1;
      }
      if (closes) accent = false;
    }
    return { words, endIndex: index - 1 };
  });
}

/**
 * Deterministic loose-type offset for a word before it lights: a small
 * horizontal/vertical drift and tilt, scaled down as the word lights.
 */
export function wordOffset(index: number): { x: number; y: number; rotate: number } {
  const hash = (seed: number) => {
    const v = Math.sin(index * 127.1 + seed * 311.7) * 43758.5453;
    return v - Math.floor(v);
  };
  return {
    x: (hash(1) * 2 - 1) * 1.2,
    y: hash(2) * 1.44,
    rotate: (hash(3) * 2 - 1) * 0.7,
  };
}
