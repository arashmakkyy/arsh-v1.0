"use client";

import { Check, Landmark, Nfc, Store } from "lucide-react";
import type { ReactNode } from "react";
import { MastercardLogo, StripeLogo } from "../../lib/brand-icons";
import type { NodeState } from "./timeline";
import type { PaymentFlowNode, PaymentFlowNodeId } from "./types";

export const DEFAULT_NODES: Record<PaymentFlowNodeId, PaymentFlowNode> = {
  terminal: { label: "Checkout", meta: "Tap to pay", detail: "A card or phone is tapped on the reader" },
  processor: { label: "Stripe", meta: "Processor", detail: "Checks risk and forwards the request" },
  network: { label: "Mastercard", meta: "Card network", detail: "Routes it to the bank that issued the card" },
  issuer: { label: "Bank", meta: "Card issuer", detail: "Checks the balance and holds the funds" },
  merchant: { label: "Your balance", detail: "Receives the payout, minus fees" },
};

function DefaultIcon({ id }: { id: PaymentFlowNodeId }) {
  const cls = "size-4 flex-none text-[var(--text-secondary)]";
  if (id === "terminal") return <Nfc className={cls} strokeWidth={1.5} aria-hidden />;
  if (id === "issuer") return <Landmark className={cls} strokeWidth={1.5} aria-hidden />;
  if (id === "merchant") return <Store className={cls} strokeWidth={1.5} aria-hidden />;
  if (id === "processor") return <StripeLogo size={16} className="flex-none" />;
  // Mastercard artwork carries the wordmark under the circles; crop to the circle band.
  return (
    <span dir="ltr" className="relative block h-[11px] w-4 flex-none overflow-hidden">
      <span className="block h-[13px] w-4 origin-top" style={{ transform: "scaleY(1.15)" }}>
        <MastercardLogo className="block h-full w-full" />
      </span>
    </span>
  );
}

function NodeIcon({ id, node }: { id: PaymentFlowNodeId; node: PaymentFlowNode }) {
  if (node.icon == null) return <DefaultIcon id={id} />;
  if (typeof node.icon === "string" && /^(https?:|data:|\/)/.test(node.icon))
    return <img src={node.icon} alt="" className="size-4 flex-none object-contain" />;
  if (typeof node.icon === "string")
    return (
      <svg viewBox="0 0 24 24" className="size-4 flex-none" aria-hidden focusable="false">
        <path d={node.icon} fill={node.color ?? "currentColor"} />
      </svg>
    );
  return <span className="flex size-4 flex-none items-center justify-center">{node.icon}</span>;
}

export function toneColor(tone: NodeState["tone"], accent: string): string {
  if (tone === "accent") return accent;
  if (tone === "success") return "var(--success)";
  return "var(--text-muted)";
}

export function NodeCard(props: {
  id: PaymentFlowNodeId;
  node: PaymentFlowNode;
  state: NodeState;
  meta: string;
  x: number; y: number; w: number; h: number;
  accent: string;
  hovered: boolean;
  onHover: (id: PaymentFlowNodeId | null) => void;
}) {
  const { node, state, accent } = props;
  const ring = state.ring
    ? `color-mix(in oklab, ${toneColor(state.ring, accent)} 55%, transparent)`
    : "var(--border)";
  return (
    <div
      className="absolute z-10 flex items-center gap-2.5 rounded-2xl border bg-[var(--surface)] px-4"
      style={{
        insetInlineStart: props.x, top: props.y, width: props.w, height: props.h,
        borderColor: ring, transition: "border-color 300ms ease",
      }}
      onMouseEnter={() => props.onHover(props.id)}
      onMouseLeave={() => props.onHover(null)}
    >
      <NodeIcon id={props.id} node={node} />
      <span className="min-w-0">
        <span className="block truncate text-[13px] leading-[19px] font-medium text-[var(--foreground)]">
          <bdi>{node.label}</bdi>
        </span>
        <span
          className="block truncate text-xs leading-[17px] tabular-nums"
          style={{ color: toneColor(state.tone, accent), transition: "color 300ms ease" }}
        >
          <bdi dir="ltr">{props.meta}</bdi>
        </span>
      </span>
      {props.hovered && node.detail ? (
        <span
          className="pointer-events-none absolute top-full start-1/2 z-20 mt-2 -translate-x-1/2 rounded-full bg-[var(--foreground)] px-2.5 py-1 text-xs leading-[17px] font-medium whitespace-nowrap text-[var(--background)] rtl:translate-x-1/2"
          role="presentation"
        >
          {node.detail}
        </span>
      ) : null}
    </div>
  );
}

export function Chip(props: {
  x: number; y: number; accent: string; success?: boolean; children: ReactNode;
}) {
  const color = props.success ? "var(--success)" : props.accent;
  return (
    <div
      aria-hidden
      className="absolute z-0 flex h-6 items-center gap-1 rounded-full border px-2.5 text-xs font-medium whitespace-nowrap tabular-nums text-[var(--foreground)]"
      style={{
        insetInlineStart: props.x, top: props.y,
        transform: "translate(-50%, -50%)",
        background: `color-mix(in oklab, ${color} 10%, var(--surface))`,
        borderColor: `color-mix(in oklab, ${color} 45%, transparent)`,
      }}
    >
      {props.success ? <Check className="size-3" strokeWidth={2} style={{ color }} /> : null}
      <bdi dir="ltr">{props.children}</bdi>
    </div>
  );
}

export function Steps(props: {
  authLabel: string; settleLabel: string; settleTime: string;
  authText: string; authP: number; settleP: number; settleActive: boolean;
  accent: string; stacked: boolean;
}) {
  const bar = (p: number) => (
    <div className="relative mt-2 h-[2px] rounded-full bg-[var(--border)]">
      <div
        className="absolute inset-y-0 start-0 rounded-full"
        style={{ width: `${p * 100}%`, background: props.accent }}
      />
    </div>
  );
  const head = (label: string, right: string, active: boolean) => (
    <div className="flex items-baseline justify-between gap-3">
      <span
        className="text-[13px] leading-[19px] font-medium"
        style={{ color: active ? "var(--foreground)" : "var(--text-secondary)" }}
      >
        {label}
      </span>
      <span className="text-xs leading-[17px] tabular-nums text-[var(--text-muted)]">
        <bdi dir="ltr">{right}</bdi>
      </span>
    </div>
  );
  return (
    <div className={props.stacked ? "mt-4 grid gap-3.5" : "mt-5 grid grid-cols-2 gap-5"}>
      <div>{head(props.authLabel, props.authText, true)}{bar(props.authP)}</div>
      <div>{head(props.settleLabel, props.settleTime, props.settleActive)}{bar(props.settleP)}</div>
    </div>
  );
}
