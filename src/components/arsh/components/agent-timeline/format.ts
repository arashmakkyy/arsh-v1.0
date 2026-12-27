export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function finiteNumber(value: number | undefined, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

export function formatDuration(seconds: number): string {
  const safe = Number.isFinite(seconds) ? Math.max(0, seconds) : 0;
  if (safe < 59.95) return `${safe.toFixed(1)}s`;
  const whole = Math.round(safe);
  const minutes = Math.floor(whole / 60);
  const rest = whole % 60;
  return `${minutes}m ${String(rest).padStart(2, "0")}s`;
}

export function formatTick(seconds: number): string {
  const safe = Math.max(0, seconds);
  if (safe < 60) {
    const rounded = Math.round(safe * 10) / 10;
    return `${Number.isInteger(rounded) ? rounded : rounded.toFixed(1)}s`;
  }
  const whole = Math.round(safe);
  const minutes = Math.floor(whole / 60);
  const rest = whole % 60;
  return `${minutes}:${String(rest).padStart(2, "0")}`;
}

export function formatTokens(tokens: number): string {
  const safe = Number.isFinite(tokens) ? Math.max(0, Math.round(tokens)) : 0;
  return String(safe).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/** Header cost: always two decimals, so the line never changes width when it rounds. */
export function formatCost(usd: number): string {
  const safe = Number.isFinite(usd) ? Math.max(0, usd) : 0;
  return `$${safe.toFixed(2)}`;
}

/** Card cost: keeps small per-span costs readable. */
export function formatPreciseCost(usd: number): string {
  const safe = Number.isFinite(usd) ? Math.max(0, usd) : 0;
  if (safe === 0) return "$0.00";
  if (safe < 0.01) return `$${safe.toFixed(4)}`;
  if (safe < 1) return `$${safe.toFixed(3)}`;
  return `$${safe.toFixed(2)}`;
}

export function formatSpeedup(multiplier: number): string {
  if (!Number.isFinite(multiplier) || multiplier <= 0) return "1x";
  if (multiplier >= 9.95) return `${Math.round(multiplier)}x`;
  return `${multiplier.toFixed(1).replace(/\.0$/, "")}x`;
}

export function roundTime(seconds: number): number {
  return Math.round(seconds * 100) / 100;
}
