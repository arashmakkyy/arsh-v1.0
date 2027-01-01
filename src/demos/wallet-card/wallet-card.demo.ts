import type { DemoEntry } from "../registry";
import { WalletCardDemo } from "./WalletCardDemo";

export const demo: DemoEntry = {
  id: "wallet-card",
  title: "Wallet Card",
  kind: "block",
  tier: "pro",
  Component: WalletCardDemo,
};
