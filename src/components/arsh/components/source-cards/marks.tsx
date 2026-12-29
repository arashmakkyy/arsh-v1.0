import {
  GitHubLogo,
  MdnLogo,
  StackOverflowLogo,
  StripeLogo,
  VercelLogo,
  WikipediaLogo,
} from "../../lib/brand-icons";
import { domainOf, markKindOf, type SourceCardsSource } from "./types";

/**
 * Real site marks from the shared brand-icons library. MDN and Stack
 * Overflow ship as wordmarks, so they are cropped to their leading glyph
 * (MDN "M" x0-144.5 of 512x148; Stack Overflow stack x0-89 of 512x114)
 * in an overflow-hidden frame anchored physical-left so RTL never mirrors
 * them. The reference renders the MDN glyph monochrome, hence fill-current.
 */
export function SourceMark({ source, size = 14 }: { source: SourceCardsSource; size?: number }) {
  if (source.icon) {
    return (
      <span aria-hidden className="grid shrink-0 place-items-center" style={{ width: size, height: size }}>
        {source.icon}
      </span>
    );
  }
  const kind = markKindOf(source);
  if (kind === "github") return <GitHubLogo size={size} className="shrink-0 text-foreground" />;
  if (kind === "stripe") return <StripeLogo size={size} className="shrink-0" />;
  if (kind === "vercel") return <VercelLogo size={size} className="shrink-0 text-foreground" />;
  if (kind === "wikipedia") return <WikipediaLogo size={size} className="shrink-0 text-foreground" />;
  if (kind === "mdn") {
    return (
      <span
        dir="ltr"
        aria-hidden
        className="block shrink-0 overflow-hidden text-foreground [&_path]:fill-current"
        style={{ width: size, height: size, fontSize: size }}
      >
        <MdnLogo size={size} className="block h-[1.024em] w-[3.543em] max-w-none shrink-0" />
      </span>
    );
  }
  if (kind === "stackoverflow") {
    return (
      <span
        dir="ltr"
        aria-hidden
        className="block shrink-0 overflow-hidden"
        style={{ width: size, height: size, fontSize: size }}
      >
        <StackOverflowLogo
          size={size}
          className="block h-[1em] w-[4.491em] max-w-none shrink-0 translate-x-[0.11em]"
        />
      </span>
    );
  }
  const letter = (domainOf(source.url)[0] ?? "?").toUpperCase();
  return (
    <span
      aria-hidden
      className="grid shrink-0 place-items-center rounded-full bg-surface-muted font-medium text-secondary"
      style={{ width: size, height: size, fontSize: Math.max(8, size - 5), lineHeight: 1 }}
    >
      {letter}
    </span>
  );
}
