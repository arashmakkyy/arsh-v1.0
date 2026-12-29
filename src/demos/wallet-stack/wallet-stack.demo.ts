import type { DemoEntry } from "../registry";
import { WalletStackDemo } from "./WalletStackDemo";

export const demo: DemoEntry = {
  id: "wallet-stack",
  title: "Wallet stack",
  kind: "component",
  tier: "pro",
  Component: WalletStackDemo,
};
