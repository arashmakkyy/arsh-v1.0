/**
 * Record timeline: six records per 6.6 second cycle, a pure function of
 * time, so the loop repeats seamlessly. Each record travels in (1.6s),
 * morphs inside the core (0.5s), then fans out (1.6s).
 */
export const CYCLE = 6.6;
export const RECORDS = 6;
export const SPACING = CYCLE / RECORDS;
export const IN_TIME = 1.6;
export const MORPH_TIME = 0.5;
export const OUT_TIME = 1.6;
export const JOURNEY = IN_TIME + MORPH_TIME + OUT_TIME;
/** Clock starts mid-flight so the first frame already shows the flow. */
export const START_PHASE = 2.6;

export type Phase = "in" | "morph" | "out" | "gone";

export interface RecordState {
  slot: number;
  source: number;
  spawn: number;
  phase: Phase;
  /** Progress within the current phase, 0 to 1. */
  t: number;
}

export function recordStates(time: number, sourceCount: number): RecordState[] {
  const states: RecordState[] = [];
  for (let slot = 0; slot < RECORDS; slot++) {
    const local = (((time - slot * SPACING) % CYCLE) + CYCLE) % CYCLE;
    const spawn = Math.round((time - local) / SPACING);
    const source = ((spawn % sourceCount) + sourceCount) % sourceCount;
    let phase: Phase = "gone";
    let t = 0;
    if (local < IN_TIME) {
      phase = "in";
      t = local / IN_TIME;
    } else if (local < IN_TIME + MORPH_TIME) {
      phase = "morph";
      t = (local - IN_TIME) / MORPH_TIME;
    } else if (local < JOURNEY) {
      phase = "out";
      t = (local - IN_TIME - MORPH_TIME) / OUT_TIME;
    }
    states.push({ slot, source, spawn, phase, t });
  }
  return states;
}

/** Even thinning: share 0.34 includes about every third record. */
export function destIncluded(spawn: number, share: number | undefined): boolean {
  const s = share ?? 1;
  if (s >= 1) return true;
  if (s <= 0) return false;
  return Math.floor((spawn + 1) * s) > Math.floor(spawn * s);
}

export function processedCount(time: number, start: number): number {
  const done = Math.floor((time - (IN_TIME + MORPH_TIME)) / SPACING) + 1;
  return start + Math.max(0, done);
}

/** Even pace with a gentle ease at both ends of a leg. */
export function easeLeg(t: number): number {
  const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  return t * 0.55 + eased * 0.45;
}

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Fade in at spawn, out at landing. */
export function edgeFade(t: number): number {
  return clamp01(Math.min(t / 0.08, (1 - t) / 0.08));
}
