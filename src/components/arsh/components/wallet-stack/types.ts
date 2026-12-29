import type { ReactNode } from "react";

export type WalletCardVariant = "metal" | "black" | "glass" | "color";
export type WalletCardFinish = "paper" | "graphite" | "clay" | "photo";

export interface WalletTransaction {
  id: string;
  merchant: string;
  detail: string;
  amount: number;
  icon?: ReactNode;
  avatar?: string;
}

export interface WalletStackCard {
  id: string;
  issuer: string;
  product: string;
  lastFour: string;
  holder: string;
  variant?: WalletCardVariant;
  /** Legacy alias for variant: paper→metal, graphite→black, clay/photo→color. */
  finish?: WalletCardFinish;
  tint?: string;
  expires?: string;
  network?: ReactNode;
  image?: string;
  balance: number;
  balanceLabel: string;
  transactions: WalletTransaction[];
}

export interface WalletStackLabels {
  allCards: string;
  validThru: string;
  endingIn: string;
  of: string;
  open: string;
  inFront: string;
  hint: string;
}

export const DEFAULT_LABELS: WalletStackLabels = {
  allCards: "All cards",
  validThru: "Valid thru",
  endingIn: "ending in",
  of: "of",
  open: "open",
  inFront: "in front",
  hint: "Arrow keys switch cards. Enter opens a card and Escape puts it back.",
};

export interface WalletStackProps {
  cards: WalletStackCard[];
  label?: string;
  currency?: string;
  locale?: string;
  labels?: Partial<WalletStackLabels>;
  onSelectedChange?: (card: WalletStackCard | null) => void;
  className?: string;
}
