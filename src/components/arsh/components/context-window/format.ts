/** 427000 -> "427K", 4100 -> "4.1K", 1000000 -> "1M", 2560 -> "2.6K". */
export function formatTokens(tokens: number): string {
  const abs = Math.abs(tokens);
  if (abs >= 1_000_000) {
    const m = tokens / 1_000_000;
    return `${Number.isInteger(m) ? m : m.toFixed(1)}M`;
  }
  if (abs >= 10_000) return `${Math.round(tokens / 1000)}K`;
  if (abs >= 1000) return `${(tokens / 1000).toFixed(1).replace(/\.0$/, "")}K`;
  return `${Math.round(tokens)}`;
}

/** Legend percent: one decimal under 10, whole number above. */
export function formatPercent(part: number, whole: number): string {
  if (whole <= 0) return "0%";
  const pct = (part / whole) * 100;
  return pct < 10 ? `${pct.toFixed(1)}%` : `${Math.round(pct)}%`;
}

export function fill(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? `{${key}}`);
}
