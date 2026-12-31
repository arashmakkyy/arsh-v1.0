import type { DemoEntry } from "../registry";
import { MagicLinkDemo } from "./MagicLinkDemo";

export const demo: DemoEntry = {
  id: "magic-link",
  title: "Magic Link",
  kind: "block",
  tier: "pro",
  Component: MagicLinkDemo,
};
