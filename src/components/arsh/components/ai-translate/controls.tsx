import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Check, ChevronDown, TriangleAlert } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { LANGUAGE_META } from "./languages";
import type { AiTranslateLabels, AiTranslateLanguageCode } from "./types";

/** Character-grid glyph matching the reference language-picker mark. */
function TranslateGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="size-4 flex-none text-secondary" aria-hidden="true" fill="none"
      stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 4.5h6.5M7.25 4.5v3M5 10.5c.8-1.6 3.7-1.6 4.5 0" />
      <path d="m14.5 10.5 2.75-6 2.75 6M15.6 8.5h3.3" />
      <path d="M4.5 14.5c2.5.6 4.5 2 6 4M10.5 14.5c-2.5.6-4.5 2-6 4" />
      <rect x="14.5" y="14" width="5.5" height="5.5" rx="1.25" />
    </svg>
  );
}

const buttonClass =
  "inline-flex h-8 items-center gap-2 rounded-[13px] border border-border-subtle bg-surface px-3 text-[13px] font-medium leading-none text-foreground transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent data-[state=open]:bg-surface-muted";

/** Crossfading label reserving the width of its longest version. */
function ReservedLabel({ options, current, reduced }: { options: string[]; current: string; reduced: boolean }) {
  return (
    <span className="relative inline-grid">
      {options.map(o => (
        <span key={o} aria-hidden="true" className="invisible col-start-1 row-start-1 whitespace-nowrap">{o}</span>
      ))}
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={current}
          className="col-start-1 row-start-1 whitespace-nowrap"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={pickTransition(reduced, { duration: 0.16, ease: motionTokens.ease.standard })}
        >
          {current}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

interface ControlsProps {
  labels: AiTranslateLabels;
  languages: AiTranslateLanguageCode[];
  source: AiTranslateLanguageCode;
  current: AiTranslateLanguageCode;
  showingOriginal: boolean;
  status: string;
  isError: boolean;
  errorTitle?: string;
  mark: ReactNode;
  reduced: boolean;
  onPick: (lang: AiTranslateLanguageCode) => void;
  onToggleOriginal: () => void;
  onRetry: () => void;
}

export function Controls(p: ControlsProps) {
  const pickerOptions = [p.labels.translate, ...p.languages.map(l => LANGUAGE_META[l].native)];
  const pickerLabel = p.showingOriginal ? p.labels.translate : LANGUAGE_META[p.current].native;
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-2">
      <DropdownMenu.Root>
        <DropdownMenu.Trigger asChild>
          <button type="button" className={buttonClass} aria-label={`${p.labels.translateTo}: ${LANGUAGE_META[p.current].english}`}>
            <TranslateGlyph />
            <ReservedLabel options={pickerOptions} current={pickerLabel} reduced={p.reduced} />
            <ChevronDown className="size-3.5 flex-none text-muted" strokeWidth={1.5} aria-hidden="true" />
          </button>
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content
            align="start"
            sideOffset={6}
            className="z-50 w-[220px] rounded-2xl border border-border-subtle bg-surface-raised p-[5px] text-foreground shadow-floating data-[state=open]:animate-none"
          >
            <DropdownMenu.Label className="px-2.5 pb-1 pt-1.5 text-xs leading-4 text-muted">
              {p.labels.translateTo}
            </DropdownMenu.Label>
            <DropdownMenu.RadioGroup value={p.current} onValueChange={v => p.onPick(v as AiTranslateLanguageCode)}>
              {p.languages.map(lang => {
                const meta = LANGUAGE_META[lang];
                const active = lang === p.current;
                return (
                  <DropdownMenu.RadioItem
                    key={lang}
                    value={lang}
                    className={`flex h-8 cursor-pointer items-center gap-2 rounded-xl py-0 pe-2.5 ps-2 text-[13px] leading-5 outline-none data-[highlighted]:bg-surface-muted ${active ? "bg-accent/10 text-accent" : ""}`}
                  >
                    <span className="grid size-3.5 flex-none place-items-center">
                      {active && <Check className="size-3.5" strokeWidth={1.5} aria-hidden="true" />}
                    </span>
                    <span className={`min-w-0 flex-1 truncate ${active ? "font-medium" : ""}`}>{meta.native}</span>
                    <span className="flex-none text-xs text-muted">
                      {lang === p.source ? p.labels.original : meta.english}
                    </span>
                  </DropdownMenu.RadioItem>
                );
              })}
            </DropdownMenu.RadioGroup>
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>

      <button
        type="button"
        className={buttonClass}
        aria-pressed={p.showingOriginal}
        aria-label={p.showingOriginal ? p.labels.showTranslation : p.labels.showOriginal}
        onClick={p.onToggleOriginal}
      >
        <ReservedLabel
          options={[p.labels.original, p.labels.translation]}
          current={p.showingOriginal ? p.labels.translation : p.labels.original}
          reduced={p.reduced}
        />
      </button>

      <div className="ms-auto flex min-w-0 items-center gap-2 text-xs leading-5 text-secondary [@container(max-width:470px)]:order-3 [@container(max-width:470px)]:ms-0 [@container(max-width:470px)]:w-full">
        {p.isError ? (
          <>
            <TriangleAlert className="size-4 flex-none text-warning" strokeWidth={1.5} aria-hidden="true" />
            <span className="truncate" title={p.errorTitle}>{p.labels.couldntTranslate}</span>
            <button
              type="button"
              onClick={p.onRetry}
              className="flex-none rounded-full px-1 font-medium text-accent hover:underline focus-visible:outline-2 focus-visible:outline-accent"
            >
              {p.labels.retry}
            </button>
          </>
        ) : (
          <>
            {p.mark}
            <span className="relative inline-grid min-w-0">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={p.status}
                  className="col-start-1 row-start-1 truncate"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={pickTransition(p.reduced, { duration: 0.16, ease: motionTokens.ease.standard })}
                >
                  {p.status}
                </motion.span>
              </AnimatePresence>
            </span>
          </>
        )}
      </div>
    </div>
  );
}
