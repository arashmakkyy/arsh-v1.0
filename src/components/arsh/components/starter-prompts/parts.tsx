"use client";

import type { ReactNode } from "react";
import { ChartColumn, ClipboardList, CodeXml, PenLine } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { ClaudeLogo, GitHubLogo, GmailLogo, GoogleCalendarLogo, LinearLogo, NotionLogo } from "../../lib/brand-icons";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { APP_NAMES, type StarterPrompt, type StarterPromptApp } from "./types";

export const ACCENT_TEXT = "light-dark(var(--accent), oklch(from var(--accent) 0.72 c h))";
export const ACCENT_FILL = "light-dark(var(--accent), oklch(from var(--accent) 0.63 c h))";

const CATEGORY_ICONS: Record<string, ReactNode> = {
  write: <PenLine size={13} strokeWidth={1.5} aria-hidden="true" />,
  code: <CodeXml size={13} strokeWidth={1.5} aria-hidden="true" />,
  analyze: <ChartColumn size={13} strokeWidth={1.5} aria-hidden="true" />,
  plan: <ClipboardList size={13} strokeWidth={1.5} aria-hidden="true" />,
};

export function categoryIcon(id: string, custom?: ReactNode): ReactNode {
  return custom ?? CATEGORY_ICONS[id] ?? null;
}

export function AppMark({ app, size = 14 }: { app: StarterPromptApp; size?: number }) {
  if (app === "gmail") return <GmailLogo size={size} />;
  if (app === "github") return <GitHubLogo size={size} className="text-foreground" />;
  if (app === "notion") return <NotionLogo size={size} className="text-foreground" />;
  if (app === "linear") return <span className="flex text-foreground [&_path]:fill-current"><LinearLogo size={size} /></span>;
  return <GoogleCalendarLogo size={size} />;
}

export function ModelMark() {
  return <ClaudeLogo size={14} />;
}

interface CardProps {
  prompt: StarterPrompt;
  categoryLabel: string;
  categoryIconNode: ReactNode;
  index: number;
  selected: boolean;
  onPick: (prompt: StarterPrompt) => void;
}

export function StarterCard({ prompt, categoryLabel, categoryIconNode, index, selected, onPick }: CardProps) {
  const reduced = useReducedMotion();
  const appName = prompt.app ? APP_NAMES[prompt.app] : null;
  return (
    <li className="min-w-0">
      <button
        type="button"
        onClick={() => onPick(prompt)}
        aria-label={[prompt.title, appName, categoryLabel].filter(Boolean).join(", ")}
        aria-pressed={selected}
        className={`block h-[72px] w-full cursor-pointer overflow-hidden rounded-[14px] border text-start transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:[outline-color:var(--focus-outline)] @min-[560px]:h-[98px] ${
          selected
            ? "border-[color-mix(in_oklab,var(--accent)_45%,var(--border))] bg-[color-mix(in_oklab,var(--accent)_9%,var(--surface))]"
            : "border-border bg-surface hover:border-border-strong hover:bg-surface-muted"
        }`}
      >
        <motion.span
          key={prompt.id}
          initial={reduced ? false : { opacity: 0, y: 2 }}
          animate={{ opacity: 1, y: 0 }}
          transition={pickTransition(reduced, {
            duration: 0.16,
            delay: index * 0.035,
            ease: motionTokens.ease.enter,
          })}
          className="flex h-full flex-col px-4 py-3.5"
        >
          <span className="flex h-4 items-center gap-2 text-xs leading-4 text-secondary">
            <span className="flex items-center gap-1.5" style={{ color: undefined }}>
              <span className="flex" style={{ color: ACCENT_TEXT }}>{categoryIconNode}</span>
              <bdi dir="ltr">{categoryLabel}</bdi>
            </span>
            {prompt.app && appName ? (
              <span className="ms-auto flex items-center gap-1.5">
                <AppMark app={prompt.app} />
                <bdi dir="ltr">{appName}</bdi>
              </span>
            ) : null}
          </span>
          <span className="mt-2.5 block truncate text-[13px] font-medium leading-5 text-foreground">
            <bdi dir="ltr">{prompt.title}</bdi>
          </span>
          {prompt.description ? (
            <span className="hidden truncate text-[13px] leading-5 text-secondary @min-[560px]:block">
              <bdi dir="ltr">{prompt.description}</bdi>
            </span>
          ) : null}
        </motion.span>
      </button>
    </li>
  );
}

export function SkeletonCard({ index }: { index: number }) {
  const widths = ["w-16", "w-3/5", "w-4/5"];
  return (
    <li aria-hidden="true" className="min-w-0">
      <div className="h-[72px] rounded-[14px] border border-border bg-surface px-4 py-3.5 @min-[560px]:h-[98px]">
        <div className="flex flex-col gap-2.5">
          {widths.map((w, i) => (
            <div
              key={w}
              className={`${w} ${i === 0 ? "h-3" : "h-3.5"} animate-pulse rounded-full bg-surface-muted motion-reduce:animate-none ${
                i === 2 ? "hidden @min-[560px]:block" : ""
              }`}
              style={{ animationDelay: `${index * 90 + i * 60}ms` }}
            />
          ))}
        </div>
      </div>
    </li>
  );
}
