import type { DemoEntry } from "../registry";
import { MarketTerminalDemo } from "./MarketTerminalDemo";

export const demo: DemoEntry = {
  id: "market-terminal",
  title: "Market Terminal",
  kind: "screen",
  tier: "pro",
  Component: MarketTerminalDemo,
};
