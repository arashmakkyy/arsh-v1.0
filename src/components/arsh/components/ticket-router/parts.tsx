import {
  Bug, CircleHelp, Frown, Lightbulb, Meh, Receipt, Smile, Wallet,
} from "lucide-react";
import { GmailLogo, IntercomLogo, SlackLogo, ZendeskLogo } from "../../lib/brand-icons";
import type { TicketChannel } from "./types";

export function ChannelMark({ channel, size = 14 }: { channel: TicketChannel; size?: number }) {
  if (channel === "email") {
    return (
      <span className="inline-flex shrink-0 text-[oklch(0.626_0.206_29)] [&_path]:fill-current" aria-hidden="true">
        <GmailLogo size={size} />
      </span>
    );
  }
  if (channel === "slack") {
    return (
      <span className="inline-flex shrink-0" aria-hidden="true">
        <SlackLogo size={size} />
      </span>
    );
  }
  if (channel === "zendesk") {
    return (
      <span className="inline-flex shrink-0 text-foreground [&_path]:fill-current" aria-hidden="true">
        <ZendeskLogo size={size} />
      </span>
    );
  }
  /* Intercom artwork is a 512x130 wordmark; crop to the leading glyph. */
  return (
    <span
      aria-hidden="true"
      dir="ltr"
      className="inline-flex shrink-0 overflow-hidden text-foreground [&_path]:fill-current [&_svg]:h-full"
      style={{ width: size, height: size }}
    >
      <IntercomLogo size={(size * 512) / 130} className="max-w-none shrink-0" />
    </span>
  );
}

const ORB_HUES: Record<string, [number, number]> = {
  "Andre Williams": [265, 220],
  "Sofia Ramirez": [230, 200],
  "Daniel Kim": [225, 195],
  "Olivia Bennett": [275, 235],
  "Hannah Walsh": [165, 195],
  "Jordan Reyes": [340, 285],
};

export function Orb({ name, size = 14 }: { name: string; size?: number }) {
  const [h1, h2] = ORB_HUES[name] ?? [250, 210];
  return (
    <span
      aria-hidden="true"
      className="relative inline-block shrink-0 overflow-hidden rounded-full"
      style={{
        width: size,
        height: size,
        background: [
          `radial-gradient(circle at 32% 28%, oklch(0.98 0.01 ${h2}) 0%, transparent 46%)`,
          `radial-gradient(circle at 82% 78%, oklch(0.55 0.17 ${h1}) 0%, transparent 62%)`,
          `radial-gradient(circle at 18% 88%, oklch(0.65 0.14 ${h2}) 0%, transparent 58%)`,
          `linear-gradient(150deg, oklch(0.9 0.06 ${h2}), oklch(0.72 0.12 ${h1}))`,
        ].join(","),
        boxShadow: "inset 0 0 0 1px oklch(0.4 0.05 260 / 0.14), inset -1px -2px 3px oklch(0.45 0.1 260 / 0.25)",
      }}
    >
      <span
        className="absolute rounded-full bg-white/70 blur-[1px]"
        style={{ width: size * 0.34, height: size * 0.2, insetInlineStart: size * 0.16, top: size * 0.1 }}
      />
    </span>
  );
}

export function intentIcon(intent: string) {
  const key = intent.toLowerCase();
  if (key.includes("bug")) return Bug;
  if (key.includes("feature")) return Lightbulb;
  if (key.includes("refund")) return Receipt;
  return Wallet;
}

export function sentimentIcon(sentiment: string) {
  const key = sentiment.toLowerCase();
  if (key.includes("frustrat") || key.includes("negative") || key.includes("angry")) return Frown;
  if (key.includes("positive") || key.includes("happy")) return Smile;
  return Meh;
}

export function sentimentTone(sentiment: string): string {
  const key = sentiment.toLowerCase();
  if (key.includes("frustrat") || key.includes("negative") || key.includes("angry")) {
    return "border-[color-mix(in_oklab,var(--tone-amber)_38%,var(--surface))] bg-[color-mix(in_oklab,var(--tone-amber)_13%,var(--surface))] text-[oklch(from_var(--tone-amber)_min(l,0.52)_c_h)]";
  }
  if (key.includes("positive") || key.includes("happy")) {
    return "border-[color-mix(in_oklab,var(--tone-green)_38%,var(--surface))] bg-[color-mix(in_oklab,var(--tone-green)_13%,var(--surface))] text-[oklch(from_var(--tone-green)_min(l,0.5)_c_h)]";
  }
  return "border-border bg-surface-muted text-secondary";
}

export { CircleHelp };
