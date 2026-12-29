import type { ReactNode } from "react";
import { Check, Circle, CircleDashed, Clock, CornerUpLeft, Eye } from "lucide-react";
import { ACCENT_INK, cn } from "./cn";
import { queryTokens } from "./sample-data";
import type { AiSearchGroup, AiSearchLabels, AiSearchResult } from "./types";

export function Kbd({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <kbd className="inline-flex h-[18px] min-w-[19px] items-center justify-center rounded-lg border border-border bg-surface px-1 pb-px font-sans text-[11px] leading-[11px] font-medium text-secondary shadow-[0_1px_0_var(--border)]">
      <span aria-hidden={label ? true : undefined}>{children}</span>
      {label ? <span className="sr-only">{label}</span> : null}
    </kbd>
  );
}

export function GroupHeading({ group }: { group: AiSearchGroup }) {
  return (
    <div className="flex h-7 items-center gap-3 px-3 text-[12px] leading-4 text-secondary" aria-hidden="true">
      <span>{group.label}</span>
      {group.source ? (
        <span className="ms-auto flex items-center gap-1.5">
          {group.source.mark}
          <span>{group.source.name}</span>
        </span>
      ) : null}
    </div>
  );
}

const STATUS_STYLE: Record<string, string> = {
  done: "bg-success/10 text-success",
  "in progress": "bg-accent/[0.07] dark:bg-accent/[0.14]",
  "in review": "bg-accent/[0.07] dark:bg-accent/[0.14]",
  todo: "bg-surface-muted text-secondary",
  backlog: "bg-surface-muted text-secondary",
};

export function StatusIcon({ status }: { status: string }) {
  const key = status.toLowerCase();
  if (key === "done") return <Check size={16} className="text-success" />;
  if (key === "in review") return <Eye size={16} className={ACCENT_INK} />;
  if (key === "backlog") return <CircleDashed size={16} className={ACCENT_INK} />;
  if (key === "in progress") return <Clock size={16} className={ACCENT_INK} />;
  return <Circle size={16} className={ACCENT_INK} />;
}

export function StatusPill({ status }: { status: string }) {
  const key = status.toLowerCase();
  const blue = key === "in progress" || key === "in review";
  return (
    <span
      className={cn(
        "inline-flex h-[22px] shrink-0 items-center rounded-full px-2 text-[12px] leading-4 font-medium whitespace-nowrap",
        STATUS_STYLE[key] ?? "bg-surface-muted text-secondary",
        blue && ACCENT_INK,
      )}
    >
      {status}
    </span>
  );
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Highlights matched query words (and retry/retries-style stems) in a title. */
export function Highlight({ text, query }: { text: string; query: string }) {
  const tokens = queryTokens(query);
  if (tokens.length === 0) return <>{text}</>;
  const alternatives = new Set<string>();
  for (const token of tokens) {
    alternatives.add(token);
    if (token.endsWith("ies")) alternatives.add(`${token.slice(0, -3)}y`);
    if (token.endsWith("s")) alternatives.add(token.slice(0, -1));
  }
  const pattern = [...alternatives].sort((a, b) => b.length - a.length).map(escapeRegExp).join("|");
  const parts = text.split(new RegExp(`(${pattern})`, "gi"));
  return (
    <>
      {parts.map((part, index) =>
        alternatives.has(part.toLowerCase()) ? (
          <mark key={index} className="rounded bg-accent/[0.13] px-px text-inherit dark:bg-accent/20">
            {part}
          </mark>
        ) : (
          <span key={index}>{part}</span>
        ),
      )}
    </>
  );
}

export interface RowProps {
  id: string;
  active: boolean;
  lit?: boolean;
  label: string;
  onActivate: () => void;
  onPick: () => void;
  children: ReactNode;
}

export function OptionRow({ id, active, lit, label, onActivate, onPick, children }: RowProps) {
  return (
    <div
      id={id}
      role="option"
      aria-selected={active}
      aria-label={label}
      onMouseEnter={onActivate}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onPick}
      className={cn(
        "flex h-10 cursor-pointer items-center gap-3 rounded-2xl px-3 text-[13px] leading-5 transition-colors duration-[80ms] @max-[520px]:gap-2 @max-[520px]:px-2",
        active && "bg-accent/[0.08] dark:bg-accent/[0.10]",
        lit && !active && "bg-accent/[0.13] dark:bg-accent/20",
        lit && active && "bg-accent/[0.13] dark:bg-accent/20",
      )}
    >
      {children}
    </div>
  );
}

export function ResultRowContent({
  result,
  group,
  query,
  badge,
}: {
  result: AiSearchResult;
  group?: AiSearchGroup;
  query: string;
  badge?: number;
}) {
  const icon = result.icon ?? (result.status ? <StatusIcon status={result.status} /> : group?.icon);
  return (
    <>
      <span className="grid size-4 shrink-0 place-items-center text-secondary">{icon}</span>
      <span className="min-w-0 shrink truncate">
        <Highlight text={result.title} query={query} />
      </span>
      {result.description ? (
        <span className="min-w-0 flex-1 shrink-[10] truncate text-secondary @max-[400px]:invisible">
          {result.description}
        </span>
      ) : (
        <span className="flex-1" />
      )}
      <span className="flex shrink-0 items-center gap-2">
        {badge ? (
          <span
            aria-hidden="true"
            className={cn(
              "grid size-[18px] place-items-center rounded-full bg-accent/[0.07] text-[12px] leading-none font-medium dark:bg-accent/[0.14]",
              ACCENT_INK,
            )}
          >
            {badge}
          </span>
        ) : null}
        {result.status ? (
          <StatusPill status={result.status} />
        ) : result.meta ? (
          <span dir="ltr" className="w-[72px] text-end text-[12px] text-secondary tabular-nums">{result.meta}</span>
        ) : null}
      </span>
    </>
  );
}

export function SimpleRowContent({
  icon,
  text,
  active,
  accentIcon,
}: {
  icon: ReactNode;
  text: string;
  active: boolean;
  accentIcon?: boolean;
}) {
  return (
    <>
      <span className={cn("grid size-4 shrink-0 place-items-center", accentIcon ? ACCENT_INK : "text-secondary")}>
        {icon}
      </span>
      <span className="min-w-0 flex-1 truncate">{text}</span>
      <CornerUpLeft
        size={14}
        className={cn("shrink-0 transition-opacity duration-150 rtl:-scale-x-100", ACCENT_INK, active ? "opacity-100" : "opacity-0")}
      />
    </>
  );
}

export function Footer({
  labels,
  model,
  notice,
}: {
  labels: AiSearchLabels;
  model: { name: string; mark?: ReactNode };
  notice: string | null;
}) {
  return (
    <div className="flex h-11 items-center gap-4 border-t border-border-subtle ps-5 pe-4 text-[12px] leading-4 text-secondary @max-[520px]:ps-4">
      {notice ? (
        <span className="flex min-w-0 items-center gap-2">
          <Check size={14} className="shrink-0 text-success" />
          <span className="truncate">{notice}</span>
        </span>
      ) : (
        <span className="flex items-center gap-4">
          <span className="flex items-center gap-2 @max-[520px]:hidden">
            <span className="flex items-center gap-[3px]">
              <Kbd label="Up arrow">↑</Kbd>
              <Kbd label="Down arrow">↓</Kbd>
            </span>
            {labels.navigate}
          </span>
          <span className="flex items-center gap-2 @max-[520px]:hidden">
            <Kbd>Enter</Kbd>
            {labels.open}
          </span>
          <span className="flex items-center gap-2">
            <Kbd>Tab</Kbd>
            {labels.askAi}
          </span>
        </span>
      )}
      <span className="ms-auto flex shrink-0 items-center gap-1.5">
        {model.mark}
        <span>{model.name}</span>
      </span>
    </div>
  );
}
