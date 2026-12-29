import type { CSSProperties } from "react";
import type { WalletCardVariant, WalletStackCard, WalletStackLabels } from "./types";

export function variantOf(card: WalletStackCard): WalletCardVariant {
  if (card.variant) return card.variant;
  if (card.finish === "graphite") return "black";
  if (card.finish === "clay" || card.finish === "photo") return "color";
  return "metal";
}

const INK: Record<WalletCardVariant, string> = {
  metal: "oklch(from var(--neutral-11) 0.3 0.01 260)",
  black: "oklch(from var(--neutral-0) 0.9 0.006 260)",
  glass: "oklch(from var(--tone-sky) 0.27 0.03 240)",
  color: "oklch(from var(--neutral-0) 0.98 0.01 260)",
};

function material(card: WalletStackCard, variant: WalletCardVariant): CSSProperties {
  const tint = card.tint ?? "var(--accent)";
  const backgrounds: Record<WalletCardVariant, string> = {
    metal:
      "conic-gradient(from 210deg at 62% 46%, transparent 0deg, oklch(from var(--neutral-0) l c h / 0.55) 24deg, transparent 58deg, oklch(from var(--neutral-6) l c h / 0.28) 96deg, transparent 140deg, oklch(from var(--neutral-0) l c h / 0.4) 196deg, transparent 248deg, oklch(from var(--neutral-6) l c h / 0.22) 300deg, transparent 360deg)," +
      "repeating-linear-gradient(0deg, oklch(from var(--neutral-8) l c h / 0.05) 0 1px, transparent 1px 3px)," +
      "linear-gradient(112deg, oklch(from var(--neutral-3) l c h) 0%, oklch(from var(--neutral-1) l c h) 34%, oklch(from var(--neutral-4) l c h) 62%, oklch(from var(--neutral-2) l c h) 100%)",
    black:
      "radial-gradient(120% 90% at 78% 8%, oklch(from var(--neutral-8) l c h / 0.5), transparent 55%)," +
      "linear-gradient(128deg, oklch(from var(--neutral-10) 0.24 0.012 260), oklch(from var(--neutral-11) 0.15 0.01 260) 55%, oklch(from var(--neutral-10) 0.2 0.012 260))",
    glass:
      "radial-gradient(90% 110% at 82% 30%, oklch(from var(--tone-sky) 0.78 0.09 h / 0.85), transparent 62%)," +
      "linear-gradient(118deg, oklch(from var(--tone-sky) 0.9 0.045 h), oklch(from var(--tone-sky) 0.82 0.08 h) 58%, oklch(from var(--tone-sky) 0.88 0.06 h))",
    color:
      `radial-gradient(95% 120% at 16% 0%, oklch(from ${tint} calc(l + 0.16) c h / 0.9), transparent 58%),` +
      `linear-gradient(122deg, oklch(from ${tint} calc(l + 0.07) c h), ${tint} 52%, oklch(from ${tint} calc(l - 0.09) c h))`,
  };
  return { background: backgrounds[variant], color: INK[variant] };
}

function Chip({ variant }: { variant: WalletCardVariant }) {
  const gold = variant === "metal" || variant === "color";
  const base = gold ? "var(--tone-amber)" : "var(--neutral-6)";
  const hi = gold ? `oklch(from ${base} 0.93 0.05 h)` : `oklch(from ${base} 0.95 0.006 h)`;
  const mid = gold ? `oklch(from ${base} 0.82 0.09 h)` : `oklch(from ${base} 0.84 0.01 h)`;
  const lo = gold ? `oklch(from ${base} 0.74 0.09 h)` : `oklch(from ${base} 0.68 0.012 h)`;
  const line = "oklch(from var(--neutral-11) l c h / 0.2)";
  const bevel = "oklch(from var(--neutral-0) l c h / 0.75)";
  return (
    <span
      aria-hidden="true"
      className="absolute top-[33.5%] start-[7%] block aspect-[4/3] w-[13.5%] overflow-hidden rounded-[18%]"
      style={{
        background: `linear-gradient(135deg, ${hi}, ${mid} 45%, ${lo} 80%, ${hi})`,
        boxShadow:
          "inset 0 0 0 1px oklch(from var(--neutral-11) l c h / 0.28), inset 0 1px 2px oklch(from var(--neutral-0) l c h / 0.8), inset 0 -2px 3px oklch(from var(--neutral-11) l c h / 0.22), 0 1px 2px oklch(from var(--neutral-11) l c h / 0.18)",
      }}
    >
      <svg viewBox="0 0 40 30" className="h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id="chip-pad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={hi} />
            <stop offset="0.55" stopColor={mid} />
            <stop offset="1" stopColor={lo} />
          </linearGradient>
        </defs>
        <g fill="url(#chip-pad)" stroke={line} strokeWidth="0.9">
          <path d="M1 8.5h11l3.5 3.5v6L12 21.5H1z" />
          <path d="M39 8.5H28l-3.5 3.5v6L28 21.5h11z" />
          <path d="M13.5 1h13v7.5h-13z" />
          <path d="M13.5 21.5h13V29h-13z" />
          <rect x="15.5" y="9.5" width="9" height="11" rx="2.5" />
        </g>
        <g fill="none" stroke={bevel} strokeWidth="0.7" opacity="0.8">
          <path d="M2 9.5h9.6l2.9 2.9M38 9.5h-9.6l-2.9 2.9M14.5 2h11M16.5 10.5h7" />
        </g>
        <rect x="17" y="11" width="6" height="8" rx="1.8" fill={hi} opacity="0.55" />
      </svg>
    </span>
  );
}

function Contactless() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="absolute top-[35%] start-[22.5%] w-[6.5%] opacity-70"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    >
      <path d="M6 9.5a4 4 0 0 1 0 5M9.5 7a8 8 0 0 1 0 10M13 4.5a12 12 0 0 1 0 15M16.5 2a16 16 0 0 1 0 20" />
    </svg>
  );
}

function HaloMark() {
  return (
    <span dir="ltr" className="inline-flex items-center gap-[0.35em]" aria-hidden="true">
      <svg viewBox="0 0 24 24" className="w-[1.5em]" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round">
        <path d="M20.5 12a8.5 8.5 0 1 1-2.6-6" />
        <circle cx="20.6" cy="3.6" r="2.1" fill="currentColor" stroke="none" />
      </svg>
      <span className="font-medium tracking-[-0.03em]">halo</span>
    </span>
  );
}

function Guilloche() {
  const paths = Array.from({ length: 20 }, (_, i) => {
    const o = i * 6.5;
    return `M ${-40 + o} 190 C 70 ${120 - o}, 120 ${210 - o}, 210 ${120 - o} S 330 ${40 - o}, 380 ${90 - o}`;
  });
  return (
    <svg viewBox="0 0 296 187" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 h-full w-full opacity-[0.08]">
      {paths.map((d) => (
        <path key={d} d={d} fill="none" stroke="oklch(from var(--neutral-0) l c h)" strokeWidth="0.7" />
      ))}
    </svg>
  );
}

export function CardFace({
  card,
  labels,
  light,
}: {
  card: WalletStackCard;
  labels: WalletStackLabels;
  light: { x: number; y: number; on: boolean };
}) {
  const variant = variantOf(card);
  return (
    <span
      className="absolute inset-0 block overflow-hidden rounded-[3.72cqw] text-start"
      style={{
        ...material(card, variant),
        boxShadow:
          "inset 0 1px 0 oklch(from var(--neutral-0) l c h / 0.45), inset 0 0 0 1px oklch(from var(--neutral-11) l c h / 0.1)",
      }}
    >
      {card.image ? (
        <img src={card.image} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover opacity-70" />
      ) : null}
      {variant === "black" ? <Guilloche /> : null}
      <span
        aria-hidden="true"
        className="absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: light.on ? 1 : 0.25,
          background: `radial-gradient(60% 85% at ${light.x}% ${light.y}%, oklch(from var(--neutral-0) l c h / 0.34), transparent 62%)`,
        }}
      />
      <span className="absolute top-[10.6%] start-[7%] text-[5.4cqw] leading-none font-medium tracking-[-0.02em]">
        <bdi>{card.issuer}</bdi>
      </span>
      <span className="absolute top-[11.8%] end-[7%] text-[3.3cqw] leading-none opacity-70">
        <bdi>{card.product}</bdi>
      </span>
      <Chip variant={variant} />
      <Contactless />
      <span className="absolute top-[56%] start-[7%] text-[4.4cqw] leading-none tracking-[0.04em]">
        <span dir="ltr" className="flex items-baseline gap-[0.55em]">
          <span aria-hidden="true" className="text-[0.6em] tracking-[0.2em] opacity-90">•••• •••• ••••</span>
          <span>{card.lastFour}</span>
        </span>
      </span>
      <span className="absolute bottom-[10.5%] start-[7%] text-[3.5cqw] leading-none">
        <bdi>{card.holder}</bdi>
      </span>
      {card.expires ? (
        <span className="absolute bottom-[9%] start-[52%] leading-none">
          <span className="block text-[2.2cqw] opacity-70">{labels.validThru}</span>
          <span dir="ltr" className="mt-[0.5cqw] block text-[3.5cqw]">{card.expires}</span>
        </span>
      ) : null}
      {card.network === null ? null : (
        <span className="absolute end-[7%] bottom-[9.5%] text-[4.2cqw] leading-none">
          {card.network ?? <HaloMark />}
        </span>
      )}
    </span>
  );
}
