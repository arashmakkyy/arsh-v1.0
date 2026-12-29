import type { DemoEntry } from "../registry";
import { StickerPeelDemo } from "./StickerPeelDemo";

export const demo: DemoEntry = {
  id: "sticker-peel",
  title: "Sticker peel",
  kind: "component",
  tier: "pro",
  Component: StickerPeelDemo,
};
