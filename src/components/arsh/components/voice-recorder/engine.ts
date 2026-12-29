/** Deterministic waveform peaks (0..1) for seeding a thread. */
export function voicePeaks(seed: number, duration: number): number[] {
  const count = Math.max(10, Math.round(14 + duration * 1.3));
  let state = (seed * 2654435761) >>> 0 || 1;
  const rand = () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
  const peaks: number[] = [];
  let level = 0.25;
  for (let i = 0; i < count; i++) {
    const envelope = Math.sin((i / count) * Math.PI) * 0.55 + 0.2;
    level += (rand() - 0.5) * 0.55;
    level = Math.min(0.92, Math.max(0.08, level));
    peaks.push(Math.round(Math.min(0.92, level * envelope + rand() * 0.18) * 100) / 100);
  }
  return peaks;
}

export function formatTime(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

export function formatTimer(seconds: number): string {
  const tenths = Math.floor((seconds % 1) * 10);
  return `${formatTime(seconds)}.${tenths}`;
}

/** Simulated microphone level (0..1) at a point in the take. */
export function simulatedLevel(elapsed: number): number {
  const phrase = Math.sin(elapsed * 1.7) * 0.5 + Math.sin(elapsed * 4.3 + 1.2) * 0.3;
  const syllable = Math.abs(Math.sin(elapsed * 11 + Math.sin(elapsed * 3.1) * 2));
  const pause = Math.sin(elapsed * 0.9 + 0.6) > 0.82 ? 0.12 : 1;
  const ramp = Math.min(1, elapsed / 1.1);
  return Math.min(0.95, Math.max(0.06, (0.28 + phrase * 0.22 + syllable * 0.42) * pause * (0.25 + ramp * 0.75)));
}
