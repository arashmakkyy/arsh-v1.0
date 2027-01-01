import type { ReactNode } from "react";
import { twMerge } from "tailwind-merge";
import { APP_ROWS, TEAM, type SupportPerson } from "./data";
import { Glyph } from "./glyphs";

export function cn(...inputs: Array<string | false | null | undefined>): string {
  return twMerge(inputs.filter(Boolean).join(" "));
}

/** Accent surface; dark accent lightens like the reference (+0.05). */
export const accentBg =
  "bg-accent dark:bg-[oklch(from_var(--accent)_calc(l+0.05)_c_h)]";
export const accentText =
  "text-accent dark:text-[oklch(from_var(--accent)_calc(l+0.1)_c_h)]";
/** Reference muted ink (0.52 light) between secondary and muted tokens. */
export const mutedText =
  "text-[color-mix(in_oklab,var(--text-secondary)_55%,var(--text-muted))]";
export const fieldBorder =
  "border-[color-mix(in_oklab,var(--border)_50%,var(--border-strong))]";

export function Avatar({
  person,
  size = 28,
  ring = false,
  online = false,
}: {
  person: SupportPerson;
  size?: number;
  ring?: boolean;
  online?: boolean;
}) {
  return (
    <span
      role="img"
      aria-label={online ? `${person.name}, online` : person.name}
      className={cn(
        "relative inline-block shrink-0 rounded-full border border-border",
        ring && "shadow-[0_0_0_2px_var(--accent)] dark:shadow-[0_0_0_2px_oklch(from_var(--accent)_calc(l+0.05)_c_h)]",
      )}
      style={{ width: size, height: size }}
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 rounded-full shadow-[inset_0_0_0_1px_oklch(0.35_0.08_260/0.35),inset_-3px_-3px_6px_oklch(0.35_0.1_260/0.3),inset_2px_3px_5px_oklch(1_0_0/0.55)]"
        style={{ background: person.orb }}
      />
      {online ? (
        <i
          aria-hidden="true"
          className="absolute end-0 bottom-0 block size-[10px] rounded-full border-2 border-surface bg-[oklch(0.72_0.17_150)] shadow-[0_0_0_1px_var(--border)]"
        />
      ) : null}
    </span>
  );
}

export function personByName(name: string): SupportPerson {
  return TEAM.find((p) => p.name === name) ?? {
    name,
    orb: TEAM[2]?.orb ?? "",
  };
}

export function IconButton({
  label,
  onClick,
  children,
  className = "",
  disabled = false,
}: {
  label: string;
  onClick?: () => void;
  children: ReactNode;
  className?: string;
  disabled?: boolean;
}) {
  return (
    <button
      disabled={disabled}
      type="button"
      aria-label={label}
      onClick={onClick}
      className={cn(
        "flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-[13px] text-secondary transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
        className,
      )}
    >
      {children}
    </button>
  );
}

export function SecondaryButton({
  onClick,
  children,
  className = "",
}: {
  onClick?: () => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex h-8 shrink-0 cursor-pointer items-center rounded-[13px] border border-border-subtle bg-surface px-3 text-[13px] leading-[18.85px] font-medium whitespace-nowrap text-foreground transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
        className,
      )}
    >
      <bdi dir="ltr">{children}</bdi>
    </button>
  );
}

function Badge({ tone, children }: { tone: string; children: string }) {
  const green = tone === "green";
  return (
    <span
      className={cn(
        "inline-flex h-[22px] shrink-0 items-center gap-1 rounded-full border px-2 text-xs leading-4 font-medium whitespace-nowrap",
        green
          ? "border-[color-mix(in_oklab,var(--success)_28%,transparent)] bg-[color-mix(in_oklab,var(--success)_12%,transparent)] text-success"
          : "border-[color-mix(in_oklab,var(--warning)_30%,transparent)] bg-[color-mix(in_oklab,var(--warning)_12%,transparent)] text-warning",
      )}
    >
      <Glyph name={green ? "check" : "alert"} size={16} />
      <bdi dir="ltr">{children}</bdi>
    </span>
  );
}

/** Decorative sample app page behind the dock; remove when mounting for real. */
export function SampleApp() {
  return (
    <div
      role="group"
      aria-label="Sample app page"
      className="absolute inset-0 flex flex-col gap-6 p-[18px] px-6 @max-[519px]:invisible @max-[519px]:gap-5 @max-[519px]:p-4"
    >
      <div className="flex items-center gap-5 border-b border-border-subtle pb-4 text-secondary">
        <strong className="font-medium text-foreground">
          <bdi dir="ltr">Harbor</bdi>
        </strong>
        <span className="flex gap-[18px] @max-[519px]:hidden">
          <bdi dir="ltr">Dashboards</bdi>
          <bdi dir="ltr">Reports</bdi>
          <span className={accentText}>
            <bdi dir="ltr">Exports</bdi>
          </span>
        </span>
        <span className="ms-auto @max-[519px]:hidden">
          <bdi dir="ltr">Fieldstone Roasters</bdi>
        </span>
      </div>
      <div>
        <h2 className="font-[family-name:var(--font-display)] text-lg leading-[19.8px] font-medium tracking-[-0.03em]">
          <bdi dir="ltr">Scheduled exports</bdi>
        </h2>
        <p className="text-secondary">
          <bdi dir="ltr">4 schedules · times in UTC</bdi>
        </p>
      </div>
      <ul className="w-full max-w-[560px]">
        {APP_ROWS.map((row) => (
          <li
            key={row.title}
            className="flex items-center justify-between gap-4 border-b border-border py-4 @max-[519px]:flex-col @max-[519px]:items-start @max-[519px]:gap-1"
          >
            <span className="flex flex-col gap-[2px]">
              <strong className="font-medium">
                <bdi dir="ltr">{row.title}</bdi>
              </strong>
              <small className={cn("text-xs leading-[17.4px]", mutedText)}>
                <bdi dir="ltr">{row.meta}</bdi>
              </small>
            </span>
            <Badge tone={row.tone}>{row.badge}</Badge>
          </li>
        ))}
      </ul>
    </div>
  );
}
