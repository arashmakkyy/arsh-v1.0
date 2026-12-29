import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Check, LoaderCircle, Star, Download } from "lucide-react";
import { formatInstalls, type AgentGalleryLabels, type AgentTemplate, joinNames } from "./types";

const primaryCls =
  "inline-flex h-8 cursor-pointer items-center justify-center gap-2 rounded-[13px] border border-accent bg-accent px-3 text-[13px] leading-[18.85px] font-medium whitespace-nowrap text-control-thumb transition-colors duration-150 hover:border-accent-strong hover:bg-accent-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed dark:border-[oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)] dark:bg-[oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)] dark:hover:border-[oklch(from_var(--accent-strong)_calc(max(l,min(l+0.08,0.55)))_c_h)] dark:hover:bg-[oklch(from_var(--accent-strong)_calc(max(l,min(l+0.08,0.55)))_c_h)]";
const ghostCls =
  "inline-flex h-8 cursor-pointer items-center justify-center gap-2 rounded-[13px] border border-transparent px-3 text-[13px] leading-[18.85px] font-medium whitespace-nowrap text-secondary transition-colors duration-150 hover:bg-surface-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed";
const softCls =
  "inline-flex h-8 cursor-pointer items-center justify-center gap-2 rounded-[13px] bg-surface-muted px-3 text-[13px] leading-[18.85px] font-medium whitespace-nowrap text-foreground transition-colors duration-150 hover:bg-border-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed";

export function PrimaryButton(props: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" {...props} className={primaryCls} />;
}
export function GhostButton(props: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" {...props} className={ghostCls} />;
}
export function SoftButton(props: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" {...props} className={softCls} />;
}

export function Mark({ children }: { children?: ReactNode }) {
  return (
    <span aria-hidden="true" className="flex h-4 w-4 shrink-0 items-center justify-center [&_svg]:shrink-0">
      {children}
    </span>
  );
}

export function StepHeader({ title, meta }: { title: ReactNode; meta?: string }) {
  return (
    <div className="flex h-5 items-center justify-between gap-3">
      <span dir="auto" className="truncate text-[13px] leading-5 font-medium text-foreground">
        {title}
      </span>
      {meta ? (
        <span className="shrink-0 text-xs leading-4 text-muted">
          <bdi dir="ltr">{meta}</bdi>
        </span>
      ) : null}
    </div>
  );
}

export function StepFooter({ children }: { children: ReactNode }) {
  return <div className="mt-auto flex items-center justify-end gap-1 pt-2">{children}</div>;
}

export function Meta({ agent, labels }: { agent: AgentTemplate; labels: AgentGalleryLabels }) {
  return (
    <span className="flex items-center gap-3 text-xs leading-4 text-muted">
      <span aria-hidden="true" className="flex items-center gap-1">
        <Star size={14} strokeWidth={1.5} className="fill-current text-secondary" />
        <bdi dir="ltr">{agent.rating.toFixed(1)}</bdi>
      </span>
      <span aria-hidden="true" className="flex items-center gap-1">
        <Download size={14} strokeWidth={1.5} />
        <bdi dir="ltr">{formatInstalls(agent.installs)}</bdi>
      </span>
      <span className="sr-only">{labels.rated(agent.rating, agent.installs)}</span>
    </span>
  );
}

export function appsSentence(agent: AgentTemplate, labels: AgentGalleryLabels): string {
  return labels.connectsTo(joinNames(agent.apps.map((a) => a.name)));
}

export function ConnectedCheck() {
  return (
    <span className="flex h-4 w-4 shrink-0 items-center justify-center text-[oklch(0.55_0.16_150)] dark:text-[oklch(0.72_0.16_150)]">
      <Check size={14} strokeWidth={2} />
    </span>
  );
}

export function Spinner() {
  return (
    <span className="flex h-4 w-4 shrink-0 items-center justify-center text-muted">
      <LoaderCircle size={14} strokeWidth={1.5} className="animate-spin" />
    </span>
  );
}

export function WorkspaceMark() {
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" className="shrink-0 text-foreground">
      <path d="M8 1.5 13.5 14 8 10.8 2.5 14Z" fill="currentColor" />
    </svg>
  );
}
