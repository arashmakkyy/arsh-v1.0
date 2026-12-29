export interface CreditUsageDay {
  date: string;
  credits: number;
}

export interface CreditBonusTier {
  min: number;
  percent: number;
}

export interface CreditPricing {
  unitPrice: number;
  currency: string;
  bonusTiers: CreditBonusTier[];
}

export interface CreditPaymentMethod {
  id: string;
  brand: "visa" | "mastercard";
  last4: string;
  expires: string;
}

export interface CreditOrder {
  credits: number;
  bonus: number;
  total: number;
  price: number;
  currency: string;
  paymentMethodId: string;
}

export interface CreditQuote {
  credits: number;
  bonus: number;
  total: number;
  price: number;
  currency: string;
}

export interface CreditTopupLabels {
  balance: string;
  credits: string;
  runningLow: string;
  healthy: string;
  lastDays: string;
  addCredits: string;
  perThousand: string;
  customAmount: string;
  autoTopup: string;
  autoTopupNote: string;
  refillBelow: string;
  expires: string;
  change: string;
  includesBonus: string;
  buy: string;
  processing: string;
  added: string;
  tryAgain: string;
  simulated: string;
  regionLabel: string;
}

export const DEFAULT_LABELS: CreditTopupLabels = {
  balance: "Credit balance",
  credits: "credits",
  runningLow: "Running low",
  healthy: "Healthy",
  lastDays: "Last 14 days",
  addCredits: "Add credits",
  perThousand: "per 1,000",
  customAmount: "Custom amount",
  autoTopup: "Auto top-up",
  autoTopupNote: "Uses the selected amount",
  refillBelow: "Refill below",
  expires: "Expires",
  change: "Change",
  includesBonus: "Includes",
  buy: "Buy credits",
  processing: "Processing",
  added: "Credits added",
  tryAgain: "Try again",
  simulated: "Simulated checkout",
  regionLabel: "Buy AI credits",
};

export const DEFAULT_PRICING: CreditPricing = {
  unitPrice: 0.01,
  currency: "USD",
  bonusTiers: [
    { min: 5000, percent: 10 },
    { min: 20000, percent: 15 },
  ],
};

const SAMPLE_CREDITS = [356, 402, 388, 441, 297, 214, 198, 423, 468, 437, 489, 452, 471, 318];

export const SAMPLE_USAGE: CreditUsageDay[] = SAMPLE_CREDITS.map((credits, i) => ({
  date: new Date(Date.UTC(2026, 9, 14 + i)).toISOString().slice(0, 10),
  credits,
}));

export const SAMPLE_PAYMENT_METHODS: CreditPaymentMethod[] = [
  { id: "visa-4242", brand: "visa", last4: "4242", expires: "08/2028" },
  { id: "mastercard-5454", brand: "mastercard", last4: "5454", expires: "03/2029" },
];

export function quoteCredits(credits: number, pricing: CreditPricing = DEFAULT_PRICING): CreditQuote {
  const tier = [...pricing.bonusTiers]
    .sort((a, b) => b.min - a.min)
    .find((t) => credits >= t.min);
  const bonus = tier ? Math.round((credits * tier.percent) / 100) : 0;
  return {
    credits,
    bonus,
    total: credits + bonus,
    price: Math.round(credits * pricing.unitPrice * 100) / 100,
    currency: pricing.currency,
  };
}

export interface CreditTopupProps {
  balance?: number;
  defaultBalance?: number;
  usage?: CreditUsageDay[];
  packs?: number[];
  pricing?: CreditPricing;
  range?: { min: number; max: number; step: number };
  defaultCredits?: number;
  paymentMethods?: CreditPaymentMethod[];
  thresholds?: number[];
  defaultAutoTopup?: { enabled: boolean; threshold: number };
  onAutoTopupChange?: (settings: { enabled: boolean; threshold: number; credits: number }) => void;
  onPaymentMethodChange?: (id: string) => void;
  onPurchase?: (order: CreditOrder, signal: AbortSignal) => Promise<void>;
  onPurchased?: (order: CreditOrder, balance: number) => void;
  labels?: Partial<CreditTopupLabels>;
  className?: string;
}
