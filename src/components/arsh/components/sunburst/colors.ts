// Series paint derived from the accent: the first top-level branch is the
// accent, the next three rotate its hue (violet / amber / teal at the blue
// preset), and later branches fall back to ink. Children step lighter toward
// the surface; dark variants are muted so rings stay luminous, not neon.
const SERIES: Array<{
  light: [string, string, string];
  dark: [string, string, string];
}> = [
  { light: ["calc(l - 0.01)", "calc(c + 0.02)", "calc(h + 4)"], dark: ["calc(l + 0.05)", "calc(c + 0.01)", "calc(h + 3)"] },
  { light: ["calc(l - 0.1)", "calc(c + 0.01)", "calc(h + 61)"], dark: ["calc(l - 0.065)", "calc(c + 0.03)", "calc(h + 69)"] },
  { light: ["calc(l + 0.13)", "c", "calc(h - 172)"], dark: ["calc(l + 0.07)", "calc(c + 0.03)", "calc(h - 182)"] },
  { light: ["calc(l - 0.01)", "calc(c + 0.03)", "calc(h - 64)"], dark: ["calc(l - 0.05)", "c", "calc(h - 87)"] },
];

const MIX = [
  [100, 100],
  [70, 68],
  [51, 46],
  [38, 34],
] as const;

export function seriesColor(topIndex: number, level: number): string {
  const mix = MIX[Math.min(Math.max(level, 0), MIX.length - 1)]!;
  if (topIndex < 0 || topIndex >= SERIES.length) {
    const ink = (pct: number) =>
      `color-mix(in oklab, var(--foreground) ${pct}%, var(--surface))`;
    const base = [32, 22, 15, 10][Math.min(Math.max(level, 0), 3)]!;
    return `light-dark(${ink(base)}, ${ink(Math.round(base * 0.94))})`;
  }
  const s = SERIES[topIndex]!;
  const paint = (variant: [string, string, string], pct: number) => {
    const base = `oklch(from var(--accent) ${variant[0]} ${variant[1]} ${variant[2]})`;
    return pct >= 100 ? base : `color-mix(in oklab, ${base} ${pct}%, var(--surface))`;
  };
  return `light-dark(${paint(s.light, mix[0])}, ${paint(s.dark, mix[1])})`;
}
