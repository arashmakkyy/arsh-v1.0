import type { DemoEntry } from "../registry";
import { EmojiPickerDemo } from "./EmojiPickerDemo";

export const demo: DemoEntry = {
  id: "emoji-picker",
  title: "Emoji picker",
  kind: "component",
  tier: "pro",
  Component: EmojiPickerDemo,
};
