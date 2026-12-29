import { ACTIVITIES } from "./data-activities";
import { KEYWORD_ALIASES } from "./data-aliases";
import { ANIMALS } from "./data-animals";
import { FLAGS } from "./data-flags";
import { FOOD } from "./data-food";
import { OBJECTS } from "./data-objects";
import { SMILEYS } from "./data-smileys";
import { SYMBOLS } from "./data-symbols";
import { TRAVEL } from "./data-travel";
import type { EmojiEntry, SkinTone } from "./types";

export interface EmojiCategory {
  id: string;
  label: string;
  entries: EmojiEntry[];
}

function parse(raw: string, categoryId: string): EmojiEntry[] {
  const out: EmojiEntry[] = [];
  for (const row of raw.split(";")) {
    if (!row) continue;
    const [emoji, name, rawKeywords, skins] = row.split("|");
    if (!emoji || !name) continue;
    let keywords =
      KEYWORD_ALIASES[emoji.replace(/\uFE0F/g, "")] ?? rawKeywords ?? "";
    if (categoryId === "animals") {
      const list = keywords ? keywords.split(",") : [];
      for (const extra of ["animal", "animals"])
        if (!list.includes(extra)) list.push(extra);
      keywords = list.join(",");
    }
    out.push({
      emoji,
      name,
      keywords,
      skins: skins ? skins.split(",") : [],
      search: `${name} ${keywords}`.toLowerCase(),
    });
  }
  return out;
}

let cache: EmojiCategory[] | null = null;
let byEmoji: Map<string, EmojiEntry> | null = null;

/** The full Emoji 15.0 dataset, parsed once and shared by every picker. */
export function getCategories(): EmojiCategory[] {
  if (!cache) {
    cache = [
      { id: "smileys", label: "Smileys and people", entries: parse(SMILEYS, "smileys") },
      { id: "animals", label: "Animals and nature", entries: parse(ANIMALS, "animals") },
      { id: "food", label: "Food and drink", entries: parse(FOOD, "food") },
      { id: "activities", label: "Activities", entries: parse(ACTIVITIES, "activities") },
      { id: "travel", label: "Travel and places", entries: parse(TRAVEL, "travel") },
      { id: "objects", label: "Objects", entries: parse(OBJECTS, "objects") },
      { id: "symbols", label: "Symbols", entries: parse(SYMBOLS, "symbols") },
      { id: "flags", label: "Flags", entries: parse(FLAGS, "flags") },
    ];
    byEmoji = new Map();
    for (const cat of cache)
      for (const entry of cat.entries)
        byEmoji.set(entry.emoji.replace(/\uFE0F/g, ""), entry);
  }
  return cache;
}

export function findEntry(emoji: string): EmojiEntry | undefined {
  getCategories();
  return byEmoji?.get(emoji.replace(/\uFE0F/g, ""));
}

/** Apply a skin tone when the emoji has a variant for it. */
export function withTone(entry: EmojiEntry, tone: SkinTone): string {
  if (tone === 0) return entry.emoji;
  return entry.skins[tone - 1] ?? entry.emoji;
}

/**
 * Relevance tiers, best first: exact name, name prefix, name-word
 * prefix, keyword prefix, then substring anywhere in name or keywords.
 * Within a keyword tier, an earlier matching keyword ranks higher.
 */
function score(entry: EmojiEntry, q: string): [number, number] | null {
  const name = entry.name.toLowerCase();
  if (name === q) return [0, 0];
  if (name.startsWith(q)) return [1, 0];
  if (name.split(/[\s-]+/).some((w) => w.startsWith(q))) return [2, 0];
  const keywords = entry.keywords.split(",").map((k) => k.trim().toLowerCase());
  const prefix = keywords.findIndex((k) => k.startsWith(q));
  if (prefix >= 0) return [3, prefix];
  if (name.includes(q)) return [4, 0];
  const substring = keywords.findIndex((k) => k.includes(q));
  if (substring >= 0) return [4, substring];
  return null;
}

/** Instant search over names and keywords, best matches first. */
export function searchEmoji(query: string): EmojiEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const hits: { entry: EmojiEntry; s: [number, number]; i: number }[] = [];
  let i = 0;
  for (const cat of getCategories()) {
    for (const entry of cat.entries) {
      const s = score(entry, q);
      if (s) hits.push({ entry, s, i });
      i += 1;
    }
  }
  hits.sort((a, b) => a.s[0] - b.s[0] || a.s[1] - b.s[1] || a.i - b.i);
  return hits.map((h) => h.entry);
}

export interface Section {
  id: string;
  label: string;
  entries: EmojiEntry[];
}

export type Row =
  | { kind: "section"; label: string; section: number; top: number; h: number }
  | { kind: "cells"; entries: EmojiEntry[]; start: number; section: number; top: number; h: number };

export function loadStored(key: string | null): {
  recent: string[];
  tone?: SkinTone;
} {
  if (!key) return { recent: [] };
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return { recent: [] };
    const parsed = JSON.parse(raw) as { recent?: string[]; tone?: SkinTone };
    return { recent: parsed.recent ?? [], tone: parsed.tone };
  } catch {
    return { recent: [] };
  }
}

/** Flatten sections into virtualized rows with cumulative offsets. */
export function buildRows(sections: Section[], cols: number, cell: number) {
  const rows: Row[] = [];
  const flat: EmojiEntry[] = [];
  const sectionTops: number[] = [];
  let top = 0;
  sections.forEach((section, si) => {
    sectionTops.push(top);
    rows.push({ kind: "section", label: section.label, section: si, top, h: 30 });
    top += 30;
    for (let i = 0; i < section.entries.length; i += cols) {
      const slice = section.entries.slice(i, i + cols);
      rows.push({ kind: "cells", entries: slice, start: flat.length, section: si, top, h: cell });
      flat.push(...slice);
      top += cell;
    }
  });
  return { rows, flat, totalH: top, sectionTops };
}
