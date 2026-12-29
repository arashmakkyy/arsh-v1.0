import type { CSSProperties, KeyboardEvent, MouseEvent } from "react";

/** Skin tone: 0 is the default yellow, 1 to 5 go from light to dark. */
export type SkinTone = 0 | 1 | 2 | 3 | 4 | 5;

export interface EmojiSelection {
  /** The chosen emoji with the skin tone applied. */
  emoji: string;
  /** The base emoji without a skin tone modifier. */
  base: string;
  /** Display name, e.g. "Thumbs up". */
  name: string;
  /** The skin tone that was applied. */
  skinTone: SkinTone;
}

export interface EmojiPickerProps {
  /** Called when an emoji is chosen by click, Enter, or Space. Check
   * `event.shiftKey` to keep a surrounding popover open for several picks. */
  onSelect?: (
    selection: EmojiSelection,
    event: MouseEvent | KeyboardEvent,
  ) => void;
  /** Controlled skin tone. */
  skinTone?: SkinTone;
  /** Skin tone before anything has been stored. */
  defaultSkinTone?: SkinTone;
  /** Called when a tone is chosen in the tone menu. */
  onSkinToneChange?: (tone: SkinTone) => void;
  /** localStorage key for recent emoji and the tone. Pass null to keep them
   * in memory for this page only. Blocked storage falls back to memory. */
  storageKey?: string | null;
  /** How many recently used emoji to keep. */
  recentLimit?: number;
  /** Shown under Popular until something has been picked. */
  defaultRecent?: string[];
  /** Emoji per row. Defaults to as many 36px cells as fit, at least 6. */
  columns?: number;
  /** Focuses the search field on mount. */
  autoFocus?: boolean;
  /** Placeholder of the search field. */
  searchPlaceholder?: string;
  /** Accessible name of the picker group. */
  label?: string;
  /** Class on the root. Set --emoji-picker-width and
   * --emoji-picker-height to size it (352px by 408px by default). */
  className?: string;
  /** Styles on the root. */
  style?: CSSProperties;
}

export interface EmojiEntry {
  emoji: string;
  name: string;
  keywords: string;
  /** Toned variants for tones 1..5, when the emoji supports them. */
  skins: string[];
  /** Precomputed lowercase search text. */
  search: string;
}

export const TONE_NAMES = [
  "Default",
  "Light",
  "Medium light",
  "Medium",
  "Medium dark",
  "Dark",
] as const;

export const TONE_GLYPHS = ["✋", "✋🏻", "✋🏼", "✋🏽", "✋🏾", "✋🏿"] as const;

export const DEFAULT_RECENT = [
  "👍", "❤️", "😂", "🎉", "🙏", "🔥", "😊", "👀", "✅",
  "🙌", "💯", "😍", "🤔", "👏", "🚀", "😅", "🥳", "👋",
];
