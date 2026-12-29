import { twMerge } from "tailwind-merge";

export function cn(...inputs: Array<string | false | null | undefined>): string {
  return twMerge(inputs.filter(Boolean).join(" "));
}

/** Accent fill that lightens on dark surfaces so white glyphs stay readable. */
export const ACCENT_FILL =
  "bg-accent dark:bg-[oklch(from_var(--accent)_max(l,min(l+0.08,0.63))_c_h)]";
