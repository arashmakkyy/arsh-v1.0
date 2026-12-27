import type { SupportDraftAttachment } from "./types";

const TONE_PAIRS: ReadonlyArray<readonly [string, string]> = [
  ["sky", "violet"],
  ["violet", "sky"],
  ["teal", "green"],
  ["amber", "rose"],
  ["rose", "orchid"],
  ["orchid", "sky"],
];

/** Current wall-clock time as HH:mm. */
export function nowTime(date: Date = new Date()): string {
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

export function firstNameOf(name: string): string {
  return name.trim().split(/\s+/)[0] ?? name;
}

export function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  const first = parts[0]?.charAt(0) ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1]?.charAt(0) ?? "") : "";
  return `${first}${last}`.toUpperCase();
}

function hashOf(value: string): number {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0;
  }
  return hash;
}

/** Deterministic gradient pair for a name so avatars stay stable across renders. */
export function tonePairFor(name: string): readonly [string, string] {
  return TONE_PAIRS[hashOf(name) % TONE_PAIRS.length] ?? ["sky", "violet"];
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

let idCounter = 0;

export function nextId(prefix: string): string {
  idCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${idCounter}`;
}

export function fileToDraftAttachment(file: File): Extract<SupportDraftAttachment, { kind: "file" }> {
  return { kind: "file", id: nextId("file"), name: file.name, size: formatBytes(file.size) };
}

export function titleCase(value: string): string {
  if (!value) return value;
  return `${value.charAt(0).toUpperCase()}${value.slice(1)}`;
}
