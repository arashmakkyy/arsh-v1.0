import {
  CupSoda,
  Flag,
  History,
  Lightbulb,
  PawPrint,
  Plane,
  Shapes,
  Smile,
  Volleyball,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { withTone } from "./data";
import type { EmojiEntry, SkinTone } from "./types";
import { TONE_GLYPHS, TONE_NAMES } from "./types";

export const CATEGORY_ICONS = [
  History,
  Smile,
  PawPrint,
  CupSoda,
  Volleyball,
  Plane,
  Lightbulb,
  Shapes,
  Flag,
];

export const ACCENT =
  "[--ep-accent:var(--accent)] dark:[--ep-accent:oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)]";

interface TabsProps {
  labels: string[];
  active: number;
  searching: boolean;
  onJump: (index: number) => void;
}

export function CategoryTabs({ labels, active, searching, onJump }: TabsProps) {
  const reduced = useReducedMotion();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const focusIdx = useRef(0);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    let next: number | null = null;
    if (e.key === "ArrowRight") next = focusIdx.current + (rtl ? -1 : 1);
    if (e.key === "ArrowLeft") next = focusIdx.current + (rtl ? 1 : -1);
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = labels.length - 1;
    if (next === null) return;
    e.preventDefault();
    focusIdx.current = Math.max(0, Math.min(labels.length - 1, next));
    refs.current[focusIdx.current]?.focus();
  };

  return (
    <div
      role="toolbar"
      aria-label="Categories"
      onKeyDown={onKeyDown}
      className="relative mx-2 flex border-b border-border-subtle"
    >
      {labels.map((label, i) => {
        const Icon = CATEGORY_ICONS[i] ?? Smile;
        const isActive = !searching && i === active;
        return (
          <button
            key={label}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            aria-label={label}
            aria-current={isActive ? "true" : undefined}
            tabIndex={i === 0 ? 0 : -1}
            onFocus={() => {
              focusIdx.current = i;
            }}
            onClick={() => onJump(i)}
            className={`flex h-9 flex-1 items-center justify-center rounded-t-[10px] outline-none transition-colors hover:bg-surface-muted focus-visible:bg-surface-muted ${
              isActive ? "text-(--ep-accent)" : "text-muted"
            }`}
          >
            <Icon size={16} strokeWidth={1.5} aria-hidden />
          </button>
        );
      })}
      {!searching && (
        <motion.span
          aria-hidden
          className="absolute bottom-0 h-0.5 bg-(--ep-accent)"
          style={{ width: `${100 / labels.length}%` }}
          initial={false}
          animate={{
            x: `${(document.dir === "rtl" ? -active : active) * 100}%`,
          }}
          transition={pickTransition(reduced, motionTokens.spring.responsive)}
        />
      )}
    </div>
  );
}

interface ToneMenuProps {
  open: boolean;
  tone: SkinTone;
  onPick: (tone: SkinTone) => void;
}

export function ToneMenu({ open, tone, onPick }: ToneMenuProps) {
  const reduced = useReducedMotion();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (open) refs.current[tone]?.focus();
  }, [open, tone]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    let next: number | null = null;
    if (e.key === "ArrowRight") next = tone + (rtl ? -1 : 1);
    if (e.key === "ArrowLeft") next = tone + (rtl ? 1 : -1);
    if (next === null) return;
    e.preventDefault();
    const clamped = Math.max(0, Math.min(5, next)) as SkinTone;
    refs.current[clamped]?.focus();
    onPick(clamped);
  };

  return (
    <div
      role="radiogroup"
      aria-label="Skin tone"
      aria-hidden={!open}
      onKeyDown={onKeyDown}
      className="absolute inset-x-3 top-3 z-10 flex h-8 items-center rounded-[14px] bg-surface-muted px-0.5"
      style={{
        clipPath: open
          ? "inset(0 0 0 0 round 14px)"
          : "inset(0 0 0 calc(100% - 34px) round 14px)",
        transition: reduced
          ? "none"
          : `clip-path 0.28s cubic-bezier(0.22, 1, 0.36, 1), visibility 0s ${open ? "0s" : "0.28s"}`,
        pointerEvents: open ? "auto" : "none",
        visibility: open ? "visible" : "hidden",
      }}
    >
      {TONE_NAMES.map((name, i) => (
        <span key={name} className="flex flex-1 justify-center">
          <button
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={tone === i}
            aria-label={name}
            tabIndex={open ? 0 : -1}
            onClick={() => onPick(i as SkinTone)}
            className={`flex size-8 items-center justify-center rounded-full text-[19px] leading-none outline-none transition-colors hover:bg-surface focus-visible:bg-surface ${
              tone === i ? "bg-surface shadow-[0_0_0_1px_var(--border)]" : ""
            }`}
          >
            <span aria-hidden>{TONE_GLYPHS[i]}</span>
          </button>
        </span>
      ))}
    </div>
  );
}

interface PreviewProps {
  entry: EmojiEntry | null;
  tone: SkinTone;
}

export function Preview({ entry, tone }: PreviewProps) {
  const reduced = useReducedMotion();
  return (
    <div
      aria-hidden
      className="flex h-[52px] shrink-0 items-center gap-3 border-t border-border-subtle px-4"
    >
      <motion.span
        key={entry ? entry.emoji : "none"}
        initial={reduced ? false : { scale: 0.82 }}
        animate={{ scale: 1 }}
        transition={pickTransition(reduced, motionTokens.spring.snappy)}
        className={`flex w-7 justify-center text-[26px] leading-none ${
          entry ? "" : "opacity-35 grayscale"
        }`}
      >
        {entry ? withTone(entry, tone) : "👋"}
      </motion.span>
      {entry ? (
        <span className="min-w-0" dir="auto">
          <span className="block truncate text-[13px] leading-[19px] text-foreground">
            {entry.name}
          </span>
          {entry.keywords && (
            <span className="block truncate text-xs leading-4 text-muted">
              {entry.keywords.split(",").slice(0, 3).join(", ")}
            </span>
          )}
        </span>
      ) : (
        <span className="text-[13px] text-muted" dir="auto">
          Pick an emoji
        </span>
      )}
    </div>
  );
}
