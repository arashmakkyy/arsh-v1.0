import { Bot, ShieldAlert, ShieldCheck } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import {
  ClaudeLogo,
  GeminiLogo,
  GitHubLogo,
  GmailLogo,
  LinearLogo,
  OpenAILogo,
  PostgresLogo,
  SentryLogo,
  StripeLogo,
  VercelLogo,
} from "./brand-icons";
import type { AgentApprovalsLabels, ApprovalBrand, ApprovalProvider, ApprovalRisk } from "./types";

export function ProviderMark({ provider, size = 16 }: { provider?: ApprovalProvider; size?: number }) {
  if (provider === "anthropic") return <ClaudeLogo size={size} />;
  if (provider === "openai")
    return (
      <span className="text-foreground">
        <OpenAILogo size={size} />
      </span>
    );
  if (provider === "google") return <GeminiLogo size={size} />;
  return <Bot size={size} aria-hidden />;
}

export function ToolMark({ brand, size = 16 }: { brand?: ApprovalBrand; size?: number }) {
  switch (brand) {
    case "vercel":
      return (
        <span className="text-foreground [&_path]:fill-current">
          <VercelLogo size={size} />
        </span>
      );
    case "gmail":
      return <GmailLogo size={size} />;
    case "postgresql":
      return <PostgresLogo size={size} />;
    case "linear":
      return <LinearLogo size={size} />;
    case "github":
      return (
        <span className="text-foreground">
          <GitHubLogo size={size} />
        </span>
      );
    case "stripe":
      return <StripeLogo size={size} />;
    case "sentry":
      return (
        <span className="text-[oklch(0.32_0.07_290)] [&_path]:fill-current dark:text-[oklch(0.74_0.09_290)]">
          <SentryLogo size={size} />
        </span>
      );
    default:
      return <Bot size={size} aria-hidden />;
  }
}

const RISK_TONE: Record<ApprovalRisk, string> = {
  low: "var(--success)",
  medium: "var(--warning)",
  high: "var(--danger)",
};

export function tonePillStyle(tone: string): CSSProperties {
  return {
    color: tone,
    backgroundColor: `color-mix(in oklab, ${tone} 7%, var(--surface))`,
    borderColor: `color-mix(in oklab, ${tone} 22%, var(--surface))`,
  };
}

export function RiskPill({
  risk,
  labels,
  withWord = true,
}: {
  risk: ApprovalRisk;
  labels: AgentApprovalsLabels;
  withWord?: boolean;
}) {
  const Icon = risk === "low" ? ShieldCheck : ShieldAlert;
  return (
    <span
      className="inline-flex h-[22px] shrink-0 items-center gap-1 rounded-full border px-2 text-xs font-medium leading-4"
      style={tonePillStyle(RISK_TONE[risk])}
    >
      <Icon size={13} aria-hidden />
      <bdi dir="ltr">
        {labels[risk]}
        {withWord ? <span className="max-[440px]:hidden"> {labels.risk}</span> : null}
      </bdi>
    </span>
  );
}

export function RollingNumber({ value, height = 16 }: { value: number; height?: number }) {
  const digits = String(value).split("");
  return (
    <span className="relative inline-flex tabular-nums" aria-hidden>
      <span className="sr-only">{value}</span>
      {digits.map((digit, i) => (
        <span
          key={i}
          className="relative inline-block overflow-hidden"
          style={{ height, width: "0.62em" }}
        >
          <span
            className="absolute start-0 top-0 flex flex-col transition-transform duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
            style={{ transform: `translateY(${-Number(digit) * height}px)` }}
          >
            {Array.from({ length: 10 }, (_, n) => (
              <span key={n} className="block text-center" style={{ height, lineHeight: `${height}px` }}>
                {n}
              </span>
            ))}
          </span>
        </span>
      ))}
    </span>
  );
}

export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-lg border border-border-strong bg-surface px-1 font-sans text-[11px] font-medium leading-none text-secondary shadow-[0_1px_0_var(--border-strong)]">
      {children}
    </kbd>
  );
}

export function relativeTime(iso: string, now: number): string {
  const minutes = Math.max(0, Math.round((now - new Date(iso).getTime()) / 60_000));
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  return hours === 1 ? "1 hr ago" : `${hours} hr ago`;
}

export function clockTime(iso: string): string {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}
