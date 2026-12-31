/** Shared measured style fragments (reference computed styles). */

/** Muted 12px text: oklch 0.52 light / 0.67 dark. */
export const MUTED =
  "text-[color:color-mix(in_oklab,var(--foreground)_56%,var(--surface))] dark:text-[color:color-mix(in_oklab,var(--foreground)_62%,var(--background))]";

/** Panel surface: white / dark lifted, 1px hairline, radius 20. */
export const PANEL = "rounded-[20px] border border-border bg-surface";

/** Accent fill with the dark-mode lightness lift (0.55 → 0.60). */
export const ACCENT_BG =
  "bg-accent dark:bg-[oklch(from_var(--accent)_calc(max(l,min(l+0.05,0.63)))_c_h)]";
export const ACCENT_TEXT =
  "text-accent dark:text-[oklch(from_var(--accent)_calc(max(l,min(l+0.05,0.63)))_c_h)]";
export const ACCENT_BORDER =
  "border-accent dark:border-[oklch(from_var(--accent)_calc(max(l,min(l+0.05,0.63)))_c_h)]";

/** Section head: Geist 13, tracking -0.03em. */
export const HEAD =
  "font-[family-name:var(--font-display)] text-[13px] leading-[14.3px] tracking-[-0.39px]";

export const PRIMARY_BUTTON = `inline-flex h-8 cursor-pointer items-center justify-center gap-2 rounded-[13px] border px-3 text-[13px] leading-[18.85px] font-medium whitespace-nowrap text-white transition-colors hover:bg-accent-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-default disabled:opacity-60 ${ACCENT_BG} ${ACCENT_BORDER}`;

export const GHOST_BUTTON =
  "inline-flex h-8 cursor-pointer items-center justify-center gap-2 rounded-[13px] border border-transparent px-3 text-[13px] leading-[18.85px] font-medium whitespace-nowrap text-secondary transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-default disabled:opacity-60";
