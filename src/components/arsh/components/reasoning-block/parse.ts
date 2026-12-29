import type { ReasoningStep } from "./types";

const BOLD_HEADING = /^\*\*(.+?)\*\*\s*$/;
const HASH_HEADING = /^#{1,6}\s+(.+?)\s*$/;
const PARTIAL_HEADING = /^\*\*([^*]*)$/;

/**
 * Turns streamed reasoning into steps. Blank lines split paragraphs; a line
 * written as **Heading** or ## Heading starts a new step. A half-streamed
 * heading never shows raw asterisks.
 */
export function parseReasoning(
  reasoning: string | ReasoningStep[] | undefined,
): ReasoningStep[] {
  if (!reasoning) return [];
  if (Array.isArray(reasoning)) {
    return reasoning
      .map((step) => ({ title: step.title?.trim() || undefined, text: step.text.trim() }))
      .filter((step) => step.title || step.text);
  }
  const steps: ReasoningStep[] = [];
  let current: ReasoningStep = { text: "" };
  const push = () => {
    const text = current.text.replace(/\n{3,}/g, "\n\n").trim();
    if (current.title || text) steps.push({ title: current.title, text });
  };
  for (const rawLine of reasoning.split("\n")) {
    const line = rawLine.trim();
    const heading =
      line.match(BOLD_HEADING)?.[1] ??
      line.match(HASH_HEADING)?.[1] ??
      (line.startsWith("**") ? line.match(PARTIAL_HEADING)?.[1] : undefined);
    if (heading !== undefined) {
      push();
      current = { title: heading.replace(/\*+$/, "").trim() || undefined, text: "" };
    } else {
      current.text += (current.text ? "\n" : "") + rawLine;
    }
  }
  push();
  return steps;
}

export function formatDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const rest = s % 60;
  return rest ? `${m}m ${rest}s` : `${m}m`;
}

export function reasoningPlainText(steps: ReasoningStep[]): string {
  return steps
    .map((step) => [step.title, step.text].filter(Boolean).join("\n"))
    .join("\n\n");
}

/** Splits streamed text into stable append-only chunks for fade-in. */
export function chunkText(text: string): string[] {
  const chunks: string[] = [];
  let rest = text;
  while (rest.length > 28) {
    const cut = rest.lastIndexOf(" ", 28);
    const at = cut > 8 ? cut + 1 : 28;
    chunks.push(rest.slice(0, at));
    rest = rest.slice(at);
  }
  if (rest) chunks.push(rest);
  return chunks;
}
