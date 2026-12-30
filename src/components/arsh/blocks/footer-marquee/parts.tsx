import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import { GitHubLogo, LinkedinLogo, XLogo, YouTubeLogo } from "./brand-icons";
import { cn } from "./cn";
import type { FooterMarqueeLink } from "./footer-marquee-data";

export const STAR_COLOR =
  "color-mix(in oklab, var(--foreground) 79%, var(--background))";
export const GHOST_COLOR =
  "color-mix(in oklab, var(--foreground) 16%, var(--background))";
export const GHOST_COLOR_DARK =
  "color-mix(in oklab, var(--foreground) 19%, var(--background))";

export function Star({
  size,
  className,
  style,
  marquee,
}: {
  size?: number;
  className?: string;
  style?: CSSProperties;
  marquee?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      data-marquee-star={marquee ? "" : undefined}
      className={cn("block flex-none", className)}
      style={{ color: STAR_COLOR, ...style }}
    >
      <path
        d="M50 0c3 26 12 38 50 50-38 12-47 24-50 50-3-26-12-38-50-50C38 38 47 26 50 0Z"
        fill="currentColor"
      />
    </svg>
  );
}

function BrandMark({ label }: { label: string }) {
  switch (label.toLowerCase()) {
    case "x":
      return <XLogo size={14} className="flex-none" />;
    case "github":
      return <GitHubLogo size={14} className="flex-none" />;
    case "youtube":
      return <YouTubeLogo size={14} className="flex-none" />;
    case "linkedin":
      return (
        <span
          dir="ltr"
          className="relative block h-[14px] w-[14px] flex-none overflow-hidden"
        >
          {/* Wordmark artwork: frame crops the blue "in" box at its end. */}
          <LinkedinLogo size={14} className="absolute top-[-0.5px] start-[-46.3px] h-[15.1px] w-[60.3px] max-w-none" />
        </span>
      );
    default:
      return null;
  }
}

export function FooterLink({
  link,
  onNavigate,
  className,
}: {
  link: FooterMarqueeLink;
  onNavigate?: (link: FooterMarqueeLink) => void;
  className?: string;
}) {
  const mark = <BrandMark label={link.label} />;
  const content = (
    <>
      {mark}
      <span>
        <bdi>{link.label}</bdi>
      </span>
      {link.external && !mark ? (
        <ArrowUpRight size={12} strokeWidth={1.5} aria-hidden="true" />
      ) : null}
    </>
  );
  const classes = cn(
    "inline-flex items-center gap-[3px] rounded-[4px] transition-colors duration-150",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]",
    className,
  );
  if (link.href) {
    return (
      <a
        href={link.href}
        {...(link.external
          ? { target: "_blank", rel: "noreferrer" }
          : undefined)}
        onClick={onNavigate ? () => onNavigate(link) : undefined}
        className={classes}
      >
        {content}
      </a>
    );
  }
  return (
    <button
      type="button"
      onClick={() => onNavigate?.(link)}
      className={cn(classes, "cursor-pointer text-start")}
    >
      {content}
    </button>
  );
}

export function Clock({ city, timeZone }: { city: string; timeZone: string }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 10000);
    return () => window.clearInterval(id);
  }, []);
  let time = "";
  try {
    time = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
      timeZone,
    }).format(now);
  } catch {
    time = "";
  }
  if (!time) return null;
  return (
    <p className="flex items-center gap-[6px]">
      <bdi>{city}</bdi>
      <time dateTime={now.toISOString()} className="tabular-nums">
        {time}
      </time>
    </p>
  );
}

/** Reduced-motion wordmark: shown once, still, fitted to the content width. */
export function StaticMark({ wordmark }: { wordmark: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [fontSize, setFontSize] = useState<number | null>(null);
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    let cancelled = false;
    const fit = () => {
      const style = getComputedStyle(wrap);
      const available =
        wrap.clientWidth -
        parseFloat(style.paddingLeft) -
        parseFloat(style.paddingRight);
      const canvas = document.createElement("canvas").getContext("2d");
      if (!canvas || available <= 0) return;
      canvas.font = `500 100px ${style.fontFamily}`;
      try {
        (canvas as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing =
          "-5.5px";
      } catch {
        /* older engines measure without tracking */
      }
      const widthAt100 = canvas.measureText(wordmark).width;
      if (widthAt100 > 0 && !cancelled) {
        setFontSize((available / widthAt100) * 100);
      }
    };
    fit();
    document.fonts?.ready.then(fit).catch(() => undefined);
    const ro = new ResizeObserver(fit);
    ro.observe(wrap);
    return () => {
      cancelled = true;
      ro.disconnect();
    };
  }, [wordmark]);
  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="pointer-events-none px-5 pt-5 pb-[14px] text-center @min-[560px]:px-8 @min-[560px]:pt-7 @min-[560px]:pb-5 @min-[880px]:px-14"
    >
      <span
        className="font-[family-name:var(--font-display)] font-medium tracking-[-0.055em] whitespace-nowrap text-foreground"
        style={{
          fontSize: fontSize ? `${fontSize}px` : "17cqw",
          lineHeight: 0.9,
        }}
      >
        {wordmark}
      </span>
    </div>
  );
}
