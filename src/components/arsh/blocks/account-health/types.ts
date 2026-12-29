import type { ReactNode } from "react";

export type AccountHealthStatus = "good" | "watch" | "risk";

export interface AccountHealthSignal {
  id: string;
  label: string;
  detail?: string;
  value: string;
  status: AccountHealthStatus;
  trend?: number[];
  source?: ReactNode;
  sourceLabel?: string;
}

export interface AccountHealthAction {
  label: string;
  title: string;
  reason: string;
  doneLabel?: string;
}

export interface AccountHealthPeriod {
  id: string;
  label: string;
  spanLabel: string;
  score: number;
  previousScore: number;
  signals: AccountHealthSignal[];
  summary: string;
  action: AccountHealthAction;
}

export interface AccountHealthAccount {
  name: string;
  plan: string;
  arr: string;
  logo?: ReactNode;
  termStart: Date | string;
  renewalDate: Date | string;
}

export interface AccountHealthInput {
  account: AccountHealthAccount;
  period: AccountHealthPeriod;
}

export interface AccountHealthProps {
  account?: AccountHealthAccount;
  periods?: AccountHealthPeriod[];
  period?: string;
  defaultPeriod?: string;
  onPeriodChange?: (period: string) => void;
  summarize?: (input: AccountHealthInput, signal: AbortSignal) => Promise<string>;
  onAction?: (action: AccountHealthAction, input: AccountHealthInput, signal: AbortSignal) => Promise<void> | void;
  model?: { name: string; mark?: ReactNode };
  asOf?: Date | string;
  className?: string;
}
