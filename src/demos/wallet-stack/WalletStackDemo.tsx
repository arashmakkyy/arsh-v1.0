import {
  ArrowDownLeft,
  Bike,
  Coffee,
  Croissant,
  Plane,
  Ship,
  ShoppingBag,
  UtensilsCrossed,
} from "lucide-react";
import { WalletStack } from "../../components/arsh/components/wallet-stack";
import type { WalletStackCard } from "../../components/arsh/components/wallet-stack";

function Orb({ from, to }: { from: string; to: string }) {
  return (
    <span
      aria-hidden="true"
      className="block h-full w-full rounded-full"
      style={{
        background:
          `radial-gradient(circle at 32% 28%, oklch(1 0 0 / 0.85), transparent 42%),` +
          `radial-gradient(circle at 74% 78%, ${to}, transparent 62%),` +
          `linear-gradient(140deg, ${from}, ${to})`,
        boxShadow:
          "inset 0 0 0 1px oklch(1 0 0 / 0.35), inset -6px -8px 12px oklch(0 0 0 / 0.18)",
      }}
    />
  );
}

const icon = "size-4";
const cards: WalletStackCard[] = [
  {
    id: "fieldnote",
    issuer: "Fieldnote",
    product: "Everyday debit",
    lastFour: "4821",
    holder: "Jordan Hayes",
    expires: "09/29",
    variant: "metal",
    balance: 3248.6,
    balanceLabel: "Available",
    transactions: [
      {
        id: "t1",
        merchant: "Ryan Mitchell",
        detail: "Dinner split · Today",
        amount: 36.5,
        icon: <Orb from="oklch(0.93 0.09 150)" to="oklch(0.76 0.11 190)" />,
      },
      {
        id: "t2",
        merchant: "Greenleaf Market",
        detail: "Groceries · Yesterday",
        amount: -84.12,
        icon: <ShoppingBag aria-hidden="true" className={icon} strokeWidth={1.5} />,
      },
      {
        id: "t3",
        merchant: "Brightline Studio",
        detail: "Payroll · Sep 18",
        amount: 2860,
        icon: <ArrowDownLeft aria-hidden="true" className={icon} strokeWidth={1.5} />,
      },
    ],
  },
  {
    id: "meridian",
    issuer: "Meridian",
    product: "Reserve credit",
    lastFour: "0917",
    holder: "Jordan Hayes",
    expires: "03/28",
    variant: "black",
    balance: 1286.44,
    balanceLabel: "Spent in September",
    transactions: [
      {
        id: "t1",
        merchant: "Alder & Pine",
        detail: "Dining · Sep 20",
        amount: -142.8,
        icon: <UtensilsCrossed aria-hidden="true" className={icon} strokeWidth={1.5} />,
      },
      {
        id: "t2",
        merchant: "Cascade Air",
        detail: "Travel · Sep 17",
        amount: -389,
        icon: <Plane aria-hidden="true" className={icon} strokeWidth={1.5} />,
      },
      {
        id: "t3",
        merchant: "Emily Parker",
        detail: "Concert tickets · Sep 16",
        amount: 64,
        icon: <Orb from="oklch(0.9 0.09 350)" to="oklch(0.7 0.13 305)" />,
      },
    ],
  },
  {
    id: "tidewater",
    issuer: "Tidewater",
    product: "Transit pass",
    lastFour: "3306",
    holder: "Jordan Hayes",
    expires: "11/27",
    variant: "glass",
    balance: 42.25,
    balanceLabel: "Pass balance",
    transactions: [
      {
        id: "t1",
        merchant: "Harbor line",
        detail: "Ferry · Today, 7:52 AM",
        amount: -3.25,
        icon: <Ship aria-hidden="true" className={icon} strokeWidth={1.5} />,
      },
      {
        id: "t2",
        merchant: "Bike share",
        detail: "22 min ride · Yesterday",
        amount: -2.5,
        icon: <Bike aria-hidden="true" className={icon} strokeWidth={1.5} />,
      },
      {
        id: "t3",
        merchant: "Auto top up",
        detail: "From Fieldnote · Sep 15",
        amount: 40,
        icon: <ArrowDownLeft aria-hidden="true" className={icon} strokeWidth={1.5} />,
      },
    ],
  },
  {
    id: "common-ground",
    issuer: "Common Ground",
    product: "Coffee club",
    lastFour: "7730",
    holder: "Jordan Hayes",
    expires: "06/28",
    variant: "color",
    tint: "oklch(0.54 0.19 258)",
    balance: 18.4,
    balanceLabel: "Prepaid",
    transactions: [
      {
        id: "t1",
        merchant: "Oat cortado",
        detail: "Pearl Street · Today, 8:10 AM",
        amount: -4.6,
        icon: <Coffee aria-hidden="true" className={icon} strokeWidth={1.5} />,
      },
      {
        id: "t2",
        merchant: "Morning bun",
        detail: "Pearl Street · Yesterday",
        amount: -3.9,
        icon: <Croissant aria-hidden="true" className={icon} strokeWidth={1.5} />,
      },
      {
        id: "t3",
        merchant: "Reload",
        detail: "From Fieldnote · Sep 14",
        amount: 25,
        icon: <ArrowDownLeft aria-hidden="true" className={icon} strokeWidth={1.5} />,
      },
    ],
  },
];

export function WalletStackDemo() {
  return (
    <div
      data-accent="blue"
      className="flex min-h-full w-full items-center justify-center bg-background px-4 py-8 text-foreground"
    >
      <a
        href="#wallet-stack-demo"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:rounded-lg focus:bg-surface focus:px-3 focus:py-2 focus:text-sm"
      >
        Skip to demo
      </a>
      <div id="wallet-stack-demo" className="w-full max-w-[296px]">
        <WalletStack label="Jordan’s cards" cards={cards} />
      </div>
    </div>
  );
}
