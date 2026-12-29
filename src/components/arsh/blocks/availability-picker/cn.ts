import { twMerge } from "tailwind-merge";

export function cn(...inputs: Array<string | false | null | undefined>): string {
  return twMerge(inputs.filter(Boolean).join(" "));
}

/** Accent fill that lightens on dark surfaces so white labels stay readable. */
export const ACCENT_FILL =
  "light-dark(var(--accent), oklch(from var(--accent) calc(max(l, min(l + 0.08, 0.63))) c h))";
