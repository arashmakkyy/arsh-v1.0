import {
  ArrowDownRight, ArrowUpRight, Compass, FileText, Globe, Link, Megaphone,
} from "lucide-react";
import { twMerge } from "tailwind-merge";
import {
  AppleLogo, BlueskyLogo, GitHubLogo, GoogleLogo, LinkedinLogo, SubstackLogo,
  XLogo, YouTubeLogo,
} from "./brand-icons";
import { DEFAULT_LABELS } from "./labels";

/** Glossy gradient orb avatar (Chloe), identical in light/dark. */
export function Orb({ size = 28 }: { size?: number }) {
  return (
    <span
      aria-hidden
      className="relative shrink-0 overflow-hidden rounded-full"
      style={{
        width: size, height: size,
        background:
          "radial-gradient(72% 48% at 32% 16%, oklch(96% 0.03 60 / 0.95), transparent 60%)," +
          "radial-gradient(95% 70% at 78% 88%, oklch(72% 0.13 35), transparent 62%)," +
          "radial-gradient(82% 62% at 18% 92%, oklch(78% 0.09 190), transparent 60%)," +
          "linear-gradient(150deg, oklch(88% 0.05 55), oklch(76% 0.09 30))",
        boxShadow: "inset 0 0 0 1px oklch(45% 0.06 40 / 0.35), inset -3px -4px 7px oklch(40% 0.08 30 / 0.35)",
      }}
    />
  );
}

/** Halden wedge mark: pie glyph in a dark rounded square (fictional brand). */
export function SiteMark({ size = 28, tone }: { size?: number; tone?: string }) {
  return (
    <span
      aria-hidden
      className="grid shrink-0 place-items-center rounded-[8px] bg-foreground text-background"
      style={tone ? { width: size, height: size, background: tone, color: "white" } : { width: size, height: size }}
    >
      <svg width={size * 0.68} height={size * 0.68} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
        <path d="M11.3 12.7H18.8A7.5 7.5 0 1 1 11.3 5.2ZM12.7 11.3V3.8A7.5 7.5 0 0 1 20.2 11.3Z" />
      </svg>
    </span>
  );
}

const lucide = { size: 16, strokeWidth: 1.5 } as const;

const glyph = {
  width: 16, height: 16, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor",
  strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true,
} as const;

/** Overview: vertical toggle sliders. */
export function OverviewIcon({ className }: { className?: string }) {
  return (
    <svg {...glyph} className={className}>
      <rect x="3" y="3" width="7" height="4" rx="2" />
      <rect x="3" y="11" width="7" height="10" rx="2" />
      <rect x="14" y="3" width="7" height="18" rx="2" />
    </svg>
  );
}

/** Goals: target with arrow. */
export function GoalsIcon({ className }: { className?: string }) {
  return (
    <svg {...glyph} className={className}>
      <path d="M15.1 2.5A10 10 0 1 0 21.5 9" />
      <circle cx="12" cy="12" r="5" />
      <path d="M19.5 4.5 12 12M19.5 4.5V2M19.5 4.5H22" />
    </svg>
  );
}

/** Online now: rounded square with pulse. */
export function OnlineIcon({ className }: { className?: string }) {
  return (
    <svg {...glyph} className={className}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <path d="M7 14l2-2 3 3 3-3 2-2" />
    </svg>
  );
}

/** Filter: horizontal sliders with rounded knobs. */
export function FilterIcon({ className }: { className?: string }) {
  return (
    <svg {...glyph} className={className}>
      <path d="M3 7h3M15 7h6M3 17h9M18 17h3" />
      <rect x="6" y="4" width="6" height="6" rx="2" />
      <rect x="12" y="14" width="6" height="6" rx="2" />
    </svg>
  );
}

/** Google "G" in solid brand blue. */
export function GoogleMark({ className }: { className?: string }) {
  return (
    <span className={className} style={{ color: "oklch(65% 0.17 258)" }}>
      <GoogleLogo size={16} className="shrink-0 [&_path]:fill-current" />
    </span>
  );
}

/** LinkedIn blue "in" box, cropped from the wordmark artwork. */
export function LinkedInMark() {
  return (
    <span aria-hidden className="relative size-4 shrink-0 overflow-hidden rounded-[3px]">
      <span className="absolute" style={{ left: -53, top: -26 }}>
        <LinkedinLogo size={69} className="max-w-none shrink-0" />
      </span>
    </span>
  );
}



/** Devices composite glyph (monitor + phone), harvested from the reference DOM;
 *  the reference uses this same mark on every device row. */
function DevicesGlyph() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.6" aria-hidden className="shrink-0 text-muted">
      <path d="M11.4924 19L7.49219 19" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M9.99219 19V15" />
      <path d="M19.4922 12H17.4922L17.7422 13H19.2422L19.4922 12Z" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M14.9922 15C14.9922 13.5858 14.9922 12.8787 15.4315 12.4393C15.8709 12 16.578 12 17.9922 12H18.9922C20.4064 12 21.1135 12 21.5528 12.4393C21.9922 12.8787 21.9922 13.5858 21.9922 15V19C21.9922 20.4142 21.9922 21.1213 21.5528 21.5607C21.1135 22 20.4064 22 18.9922 22H17.9922C16.578 22 15.8709 22 15.4315 21.5607C14.9922 21.1213 14.9922 20.4142 14.9922 19V15Z" />
      <path d="M11.4922 15H7.69219C5.00518 15 3.66168 15 2.82693 14.1841C1.99219 13.3682 1.99219 12.055 1.99219 9.42857V7.57143C1.99219 4.94503 1.99219 3.63183 2.82693 2.81592C3.66168 2 5.00518 2 7.69219 2H15.2922C17.9792 2 19.3227 2 20.1574 2.81592C20.9922 3.63183 20.9922 4.94503 20.9922 7.57143V8.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Row leading mark: real brand logos where the library has them. */
export function RowIcon({ icon, flag }: { icon: string; flag?: string }) {
  if (flag) return <span aria-hidden className="w-4 shrink-0 text-center text-[13px] leading-none">{flag}</span>;
  switch (icon) {
    case "google": return <GoogleMark className="shrink-0" />;
    case "x": return <XLogo size={15} className="shrink-0" />;
    case "github": return <GitHubLogo size={16} className="shrink-0" />;
    case "linkedin": return <LinkedInMark />;
    case "youtube": return <YouTubeLogo size={16} className="shrink-0" />;
    case "apple": return <AppleLogo size={16} className="shrink-0" />;
    case "hn":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden className="shrink-0">
          <path fill="oklch(69% 0.19 42)" d="M0 24V0h24v24H0zM6.951 5.896l4.112 7.708v5.064h1.583v-4.972l4.148-7.799h-1.749l-2.457 4.875c-.372.745-.688 1.434-.688 1.434s-.297-.708-.651-1.434L8.831 5.896h-1.88z" />
        </svg>
      );
    case "substack": return <SubstackLogo size={16} className="shrink-0" />;
    case "bluesky": return <BlueskyLogo size={16} className="shrink-0" />;
    case "file": return <FileText {...lucide} className="shrink-0 text-muted" />;
    case "link": return <Link size={16} strokeWidth={1.6} className="shrink-0 text-muted" />;
    case "megaphone": return <Megaphone {...lucide} className="shrink-0 text-muted" />;
    case "monitor":
    case "smartphone":
    case "tablet": return <DevicesGlyph />;
    case "compass": return <Compass {...lucide} className="shrink-0 text-muted" />;
    default: return <Globe {...lucide} className="shrink-0 text-muted" />;
  }
}

/** Signed change with direction arrow; `invert` for bounce-rate-like metrics. */
export function Delta({ value, invert = false, suffix = "%", className }: {
  value: number; invert?: boolean; suffix?: string; className?: string;
}) {
  const up = value >= 0;
  const good = invert ? !up : up;
  const Icon = up ? ArrowUpRight : ArrowDownRight;
  return (
    <span dir="ltr"
      className={twMerge("inline-flex items-center gap-0.5 text-[12.5px] font-medium tabular-nums", className)}
      style={{ color: good ? "var(--tone-green)" : "var(--tone-rose)" }}
    >
      <Icon size={13} strokeWidth={2} aria-hidden />
      {Math.abs(value).toFixed(1)}{suffix}
      <span className="sr-only">{up ? DEFAULT_LABELS.upOnPrevious : DEFAULT_LABELS.downOnPrevious}</span>
    </span>
  );
}

export function Segmented<T extends string>({ options, value, onChange, label }: {
  options: { id: T; label: string }[]; value: T; onChange: (v: T) => void; label: string;
}) {
  return (
    <div role="group" aria-label={label}
      className="flex shrink-0 items-center gap-0.5 rounded-[14px] border border-border bg-surface-muted p-[3px]">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={value === o.id}
          onClick={() => onChange(o.id)}
          onKeyDown={(e) => {
            if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
            const i = options.findIndex((x) => x.id === value);
            const dir = (e.key === "ArrowRight" ? 1 : -1) * (document.dir === "rtl" ? -1 : 1);
            const next = options[(i + dir + options.length) % options.length];
            if (next) onChange(next.id);
          }}
          className={twMerge(
            "h-[30px] rounded-[11px] px-3 text-[13px] whitespace-nowrap transition-colors",
            value === o.id
              ? "bg-surface font-medium text-accent shadow-[var(--shadow-resting)]"
              : "text-secondary hover:text-foreground",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
