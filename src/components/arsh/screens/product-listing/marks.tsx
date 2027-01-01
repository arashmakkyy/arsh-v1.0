import { Globe } from "lucide-react";
import { AmazonLogo, InstagramOutlineLogo, TikTokLogo } from "./brand-icons";
import type { ChannelId } from "./types";

// Real brand marks from the shared brand-icons library (Instagram outline
// variant matches the reference glyph; TikTok/Amazon library marks).
export function ChannelMark({ channel, size = 16 }: { channel: ChannelId; size?: number }) {
  if (channel === "instagram")
    return <InstagramOutlineLogo size={size} className="shrink-0" />;
  if (channel === "tiktok")
    return <TikTokLogo size={size} className="shrink-0 text-foreground" />;
  if (channel === "amazon")
    return (
      <span className="inline-flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
        <AmazonLogo size={size} />
      </span>
    );
  return <Globe size={size} strokeWidth={1.5} className="shrink-0 text-secondary" aria-hidden="true" />;
}

// Store seed mark: dark rounded square, pale leaf glyph (fictional brand).
export function SeedMark({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" aria-hidden="true" className="shrink-0">
      <rect width="26" height="26" rx="7" className="fill-foreground" />
      <path d="M18.5 7.5c-4.8.2-8.6 2.4-10.2 6-.9 2-1 4.4-.3 6.5.2-.4.5-.9.8-1.3 1.8-2.6 4.4-4.7 7.4-6-2.4 1.8-4.4 4.1-5.8 6.8-.3.6-.6 1.2-.8 1.8 2.2.5 4.5.1 6.3-1.1 2.9-1.9 4.3-5.4 4.1-9.5 0-1.1-.2-2.2-.5-3.2Z" className="fill-background" />
    </svg>
  );
}

// Glossy blue orb avatar (sample person), identical in light and dark.
export function Orb({ size = 26 }: { size?: number }) {
  return (
    <span aria-hidden="true" className="relative inline-block shrink-0 overflow-hidden rounded-full"
      style={{ width: size, height: size, background: "radial-gradient(circle at 32% 28%, oklch(88% 0.09 240), oklch(62% 0.17 255) 45%, oklch(38% 0.16 262) 100%)" }}>
      <span className="absolute rounded-full bg-white/70 blur-[1px]"
        style={{ width: size * 0.34, height: size * 0.2, insetInlineStart: size * 0.16, top: size * 0.1, transform: "rotate(-24deg)" }} />
    </span>
  );
}

// Archive-box glyph matching the reference bulk-bar mark (open lid, clasp).
export function ArchiveBox({ size = 15, strokeWidth = 1.5 }: { size?: number; strokeWidth?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
      <path d="M8.5 4H5.5A1.5 1.5 0 0 0 4 5.5V18a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V5.5A1.5 1.5 0 0 0 18.5 4h-3" />
      <path d="M12 4v6.5" />
      <rect x="9.75" y="10.5" width="4.5" height="4.5" rx="1" />
    </svg>
  );
}
