export type WalletId = "main" | "reserve";
export type WalletPeriod = "1W" | "1M" | "1Y";
export type WalletAction = "send" | "deposit" | "swap" | "buy";
export type EntryKind =
  | "payment"
  | "subscription"
  | "purchase"
  | "hosting"
  | "allocation"
  | "added"
  | "sent"
  | "transfer"
  | "index";

export interface WalletEntry {
  id: string;
  kind: EntryKind;
  title: string;
  detail: string;
  amountCents: number;
}

export interface WalletCardLabels {
  walletPreview: string;
  mainWallet: string;
  reserveWallet: string;
  availableBalance: string;
  balanceHidden: string;
  hideBalance: string;
  showBalance: string;
  thisMonth: string;
  searchActivity: string;
  notifications: string;
  noticeTitle: string;
  noticeBody: string;
  noticeFoot: string;
  historyPeriod: string;
  exploreHistory: string;
  send: string;
  deposit: string;
  swap: string;
  buy: string;
  recentActivity: string;
  allActivity: string;
  viewAll: string;
  showLess: string;
  noMatches: string;
  demoWallet: string;
  addDemo: string;
  closeAction: string;
  recipient: string;
  recipientPlaceholder: string;
  amount: string;
  amountError: string;
  sendTitle: string;
  sendBody: string;
  recordPayment: string;
  depositTitle: string;
  depositBody: string;
  addFunds: string;
  swapTitle: string;
  swapBody: string;
  moveFunds: string;
  buyTitle: string;
  buyBody: string;
  buyShares: string;
  justNowActivity: string;
  justNowTransfer: string;
}

export const DEFAULT_LABELS: WalletCardLabels = {
  walletPreview: "Wallet preview",
  mainWallet: "Main wallet",
  reserveWallet: "Reserve wallet",
  availableBalance: "Available balance",
  balanceHidden: "Balance hidden",
  hideBalance: "Hide balance",
  showBalance: "Show balance",
  thisMonth: "this month",
  searchActivity: "Search activity",
  notifications: "Notifications",
  noticeTitle: "Wallet updates",
  noticeBody: "Your $850.00 payment from Studio North arrived on 18 September.",
  noticeFoot: "Demo notification · No live account connected",
  historyPeriod: "Balance history period",
  exploreHistory: "Explore sample balance history",
  send: "Send",
  deposit: "Deposit",
  swap: "Swap",
  buy: "Buy",
  recentActivity: "Recent activity",
  allActivity: "All activity",
  viewAll: "View all",
  showLess: "Show less",
  noMatches: "No activity matches your search.",
  demoWallet: "Demo wallet",
  addDemo: "Add $124.50",
  closeAction: "Close action",
  recipient: "Recipient",
  recipientPlaceholder: "e.g. Studio North",
  amount: "Amount in USD",
  amountError: "Enter an amount between $0.01 and $1,000,000.00.",
  sendTitle: "Send",
  sendBody: "Send a payment.",
  recordPayment: "Record payment",
  depositTitle: "Deposit",
  depositBody: "Add funds to this wallet.",
  addFunds: "Add funds",
  swapTitle: "Swap",
  swapBody: "Move funds to {wallet}.",
  moveFunds: "Move funds",
  buyTitle: "Buy",
  buyBody: "Buy shares in an index fund.",
  buyShares: "Buy shares",
  justNowActivity: "Just now · Activity",
  justNowTransfer: "Just now · Transfer",
};

export const PERIODS: Array<{ id: WalletPeriod; caption: string; fractions: number[]; labels: string[] }> = [
  {
    id: "1W",
    caption: "Last 7 days",
    fractions: [0.87, 0.89, 0.88, 0.94, 0.92, 0.96, 1],
    labels: ["Day 1", "Day 2", "Day 3", "Day 4", "Day 5", "Day 6", "Day 7"],
  },
  {
    id: "1M",
    caption: "Last 30 days",
    fractions: [0.84, 0.85, 0.83, 0.88, 0.87, 0.9, 0.88, 0.94, 0.92, 0.96, 0.95, 1],
    labels: Array.from({ length: 12 }, (_, i) => `September ${i + 1}`),
  },
  {
    id: "1Y",
    caption: "Last 12 months",
    fractions: [0.58, 0.64, 0.61, 0.7, 0.68, 0.76, 0.74, 0.83, 0.8, 0.9, 0.93, 1],
    labels: Array.from({ length: 12 }, (_, i) => `Month ${i + 1}`),
  },
];

export const INITIAL_ENTRIES: Record<WalletId, WalletEntry[]> = {
  main: [
    { id: "client-payment", kind: "payment", title: "Client payment", detail: "18 Sep · Studio North", amountCents: 85_000 },
    { id: "workspace-tools", kind: "subscription", title: "Workspace tools", detail: "16 Sep · Subscription", amountCents: -4_800 },
    { id: "type-license", kind: "purchase", title: "Type license", detail: "14 Sep · Purchase", amountCents: -1_200 },
    { id: "website-hosting", kind: "hosting", title: "Website hosting", detail: "10 Sep · Cloud plan", amountCents: -2_400 },
    { id: "design-retainer", kind: "payment", title: "Design retainer", detail: "8 Sep · Forma Studio", amountCents: 125_000 },
  ],
  reserve: [
    { id: "monthly-allocation", kind: "allocation", title: "Monthly allocation", detail: "12 Sep · From main wallet", amountCents: 50_000 },
  ],
};

export const INITIAL_CHANGE_CENTS: Record<WalletId, number> = { main: 201_600, reserve: 50_000 };
export const RESERVE_BALANCE_CENTS = 285_000;
export const DEMO_ADD_CENTS = 12_450;

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export function formatMoney(cents: number): string {
  return usd.format(cents / 100);
}

export function formatSigned(cents: number): string {
  return `${cents < 0 ? "−" : "+"}${formatMoney(Math.abs(cents))}`;
}
