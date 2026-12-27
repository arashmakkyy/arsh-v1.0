import type { AiCommandItem } from "./types";

export type Range = [start: number, end: number];

export interface SearchMatch {
  item: AiCommandItem;
  score: number;
  ranges: Range[];
}

function isWordChar(char: string | undefined): boolean {
  return Boolean(char && /[\p{L}\p{N}]/u.test(char));
}

/** First index where `word` starts a word in `text`, or -1. */
function wordStart(text: string, word: string): number {
  for (let at = text.indexOf(word); at !== -1; at = text.indexOf(word, at + 1)) {
    if (at === 0 || !isWordChar(text.charAt(at - 1))) return at;
  }
  return -1;
}

function scoreItem(item: AiCommandItem, words: string[]): { score: number; ranges: Range[] } | null {
  const label = item.label.toLowerCase();
  const meta = item.meta?.toLowerCase() ?? "";
  const keywords = (item.keywords ?? []).map((keyword) => keyword.toLowerCase());
  let score = 0;
  const ranges: Range[] = [];
  for (const word of words) {
    const inLabel = wordStart(label, word);
    if (inLabel === 0) {
      score += 100;
      ranges.push([0, word.length]);
      continue;
    }
    if (inLabel > 0) {
      score += 80;
      ranges.push([inLabel, inLabel + word.length]);
      continue;
    }
    if (wordStart(meta, word) !== -1) {
      score += 50;
      continue;
    }
    if (keywords.some((keyword) => wordStart(keyword, word) !== -1)) {
      score += 40;
      continue;
    }
    return null;
  }
  return { score, ranges };
}

/** Synchronous word-prefix search over items. Ties keep the given order. */
export function searchItems(items: AiCommandItem[], query: string): SearchMatch[] {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return items.map((item) => ({ item, score: 0, ranges: [] }));
  const matches: Array<SearchMatch & { order: number }> = [];
  items.forEach((item, order) => {
    const result = scoreItem(item, words);
    if (result) matches.push({ item, score: result.score, ranges: result.ranges, order });
  });
  return matches
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .map(({ item, score, ranges }) => ({ item, score, ranges }));
}

export interface HighlightSegment {
  text: string;
  match: boolean;
}

/** Split text into plain and matched segments from possibly overlapping ranges. */
export function splitHighlight(text: string, ranges: Range[]): HighlightSegment[] {
  if (!ranges.length) return [{ text, match: false }];
  const marked = new Array<boolean>(text.length).fill(false);
  for (const [start, end] of ranges) {
    for (let i = Math.max(0, start); i < Math.min(text.length, end); i += 1) marked[i] = true;
  }
  const segments: HighlightSegment[] = [];
  for (let i = 0; i < text.length; ) {
    let end = i;
    while (end < text.length && marked[end] === marked[i]) end += 1;
    segments.push({ text: text.slice(i, end), match: Boolean(marked[i]) });
    i = end;
  }
  return segments;
}
