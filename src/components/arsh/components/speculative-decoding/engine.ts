import type { DecodeRound, DecodeStats, DecodeToken } from "./types";

export interface PlannedRound extends DecodeRound {
  /** Index of this round's first output token in the full answer. */
  start: number;
}

export interface Plan {
  rounds: PlannedRound[];
  /** Full answer tokens in order. */
  answer: string[];
  /** Who wrote each answer token. */
  writers: ("draft" | "target")[];
}

function rng(seed: number) {
  let state = seed >>> 0 || 1;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

/** Plan the simulated run: the draft guesses, the first miss ends the round. */
export function planSimulation(
  tokens: DecodeToken[],
  draftLength: number,
  seed: number,
): Plan {
  const rand = rng(seed);
  const rounds: PlannedRound[] = [];
  let pos = 0;
  while (pos < tokens.length) {
    const remaining = tokens.length - pos;
    const count = Math.max(0, Math.min(draftLength, remaining - 1));
    const draft: string[] = [];
    let accepted = 0;
    let missed = false;
    for (let i = 0; i < count; i++) {
      const token = tokens[pos + i]!;
      const ease = token.ease ?? 0.85;
      if (!missed && rand() < ease) {
        draft.push(token.text);
        accepted++;
      } else {
        missed = true;
        draft.push(token.miss ?? token.text);
      }
    }
    const targetIndex = pos + accepted;
    rounds.push({
      draft,
      accepted,
      target: tokens[targetIndex]!.text,
      start: pos,
    });
    pos = targetIndex + 1;
  }
  return buildPlan(rounds);
}

export function planRecorded(recorded: DecodeRound[]): Plan {
  let start = 0;
  const rounds = recorded.map((round) => {
    const planned = { ...round, start };
    start += round.accepted + 1;
    return planned;
  });
  return buildPlan(rounds);
}

function buildPlan(rounds: PlannedRound[]): Plan {
  const answer: string[] = [];
  const writers: ("draft" | "target")[] = [];
  for (const round of rounds) {
    for (let i = 0; i < round.accepted; i++) {
      answer.push(round.draft[i]!);
      writers.push("draft");
    }
    answer.push(round.target);
    writers.push("target");
  }
  return { rounds, answer, writers };
}

export function statsFor(
  rounds: PlannedRound[],
  completed: number,
  draftCost: number,
): DecodeStats {
  const done = rounds.slice(0, completed);
  const drafted = done.reduce((sum, r) => sum + r.draft.length, 0);
  const accepted = done.reduce((sum, r) => sum + r.accepted, 0);
  const tokens = accepted + done.length;
  const passes = done.length;
  const cost = passes + drafted * draftCost;
  return {
    passes,
    drafted,
    accepted,
    tokens,
    acceptance: drafted ? accepted / drafted : 0,
    tokensPerPass: passes ? tokens / passes : 0,
    speedup: cost ? tokens / cost : 0,
  };
}

export function fill(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    String(values[key] ?? ""),
  );
}

const ORDINALS = ["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth"];

export function ordinal(n: number) {
  return ORDINALS[n - 1] ?? `${n}th`;
}

export const trim = (text: string) => text.trim() || text;
