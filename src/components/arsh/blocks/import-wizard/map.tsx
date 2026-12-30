import { ArrowLeft, ArrowRight, Check, ChevronDown } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { cn } from "./cn";
import { columnExamples } from "./logic";
import { motionTokens, pickTransition } from "./motion";
import {
  ACCENT_TEXT, Footer, Heading, MUTED, PrimaryButton, RollingNumber,
  SecondaryButton, STRONG_BORDER,
} from "./parts";
import type { ColumnMapping, ImportTarget, ParsedFile } from "./types";

function confidenceTone(confidence: number): string {
  if (confidence >= 90) return "text-success";
  if (confidence >= 75) return ACCENT_TEXT;
  return "text-warning";
}
function meterTone(confidence: number): string {
  if (confidence >= 90) return "bg-success";
  if (confidence >= 75) return "bg-accent dark:bg-[color-mix(in_oklab,var(--accent)_88%,white)]";
  return "bg-warning";
}

export function MapStep(props: {
  file: ParsedFile;
  targets: ImportTarget[];
  mappings: ColumnMapping[];
  onChange: (col: number, targetKey: string | null) => void;
  onBack: () => void;
  onNext: () => void;
}) {
  const reduced = useReducedMotion();
  const [openCol, setOpenCol] = useState<number | null>(null);
  const [menuPos, setMenuPos] = useState<{ top: number; insetStart: number; width: number } | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const matched = props.mappings.filter((m) => m.targetKey && m.resolved).length;
  const requiredMissing = props.targets.some(
    (t) => t.required && !props.mappings.some((m) => m.targetKey === t.key),
  );

  useEffect(() => {
    if (openCol === null) return;
    const close = (e: KeyboardEvent) => { if (e.key === "Escape") setOpenCol(null); };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [openCol]);

  const toggleMenu = (col: number, button: HTMLButtonElement) => {
    if (openCol === col) { setOpenCol(null); return; }
    const root = rootRef.current?.getBoundingClientRect();
    const rect = button.getBoundingClientRect();
    if (root) {
      const rtl = getComputedStyle(button).direction === "rtl";
      setMenuPos({
        top: rect.bottom - root.top + 6,
        insetStart: rtl ? root.right - rect.right : rect.left - root.left,
        width: Math.max(rect.width, 190),
      });
    }
    setOpenCol(col);
  };

  const labelFor = (key: string | null) => {
    const target = props.targets.find((t) => t.key === key);
    if (!target) return "Do not import";
    return target.required ? `${target.label} (required)` : target.label;
  };

  return (
    <div ref={rootRef} className="relative grid gap-[18px]">
      <Heading title="Map columns">
        <RollingNumber value={matched} /> of {props.file.headers.length} columns matched
      </Heading>
      <ul
        ref={listRef}
        onScroll={() => setOpenCol(null)}
        className="grid h-[300px] content-start overflow-x-hidden overflow-y-auto rounded-[22px] border border-border"
      >
        {props.file.headers.map((header, col) => {
          const mapping = props.mappings[col] ?? { targetKey: null, confidence: 0, resolved: false };
          const skipped = mapping.resolved && !mapping.targetKey;
          return (
            <li
              key={col}
              className="grid grid-cols-[minmax(0,1fr)_16px_minmax(0,1.25fr)] items-center gap-3 border-b border-border-subtle py-2.5 ps-4 pe-3 last:border-b-0 @max-[560px]:grid-cols-1 @max-[560px]:gap-1.5"
            >
              <div className="grid min-w-0">
                <span className={cn("truncate text-[13px] font-medium", skipped && MUTED)}>
                  <bdi dir="ltr">{header}</bdi>
                </span>
                <span className={cn("truncate text-xs leading-[1.45]", MUTED)}>
                  <bdi dir="ltr">{columnExamples(props.file, col)}</bdi>
                </span>
              </div>
              <ArrowRight size={16} className={cn("rtl:-scale-x-100 @max-[560px]:hidden", MUTED)} aria-hidden />
              <div className="grid grid-cols-[minmax(0,1fr)_92px] items-center gap-3">
                <span className="sr-only" id={`field-label-${col}`}>Field for {header}</span>
                <button
                  type="button"
                  disabled={!mapping.resolved}
                  aria-labelledby={`field-label-${col}`}
                  aria-haspopup="listbox"
                  aria-expanded={openCol === col}
                  onClick={(e) => toggleMenu(col, e.currentTarget)}
                  className={cn(
                    "flex h-[34px] min-w-0 items-center justify-between gap-2 rounded-[14px] border bg-surface py-0 ps-3 pe-2.5 text-start text-[13px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent/40 disabled:opacity-60",
                    openCol === col ? "border-accent" : STRONG_BORDER,
                  )}
                >
                  <span className="truncate">
                    {mapping.resolved ? labelFor(mapping.targetKey) : "Matching…"}
                  </span>
                  <ChevronDown
                    size={14}
                    aria-hidden
                    className={cn("shrink-0 transition-transform", MUTED, openCol === col && "rotate-180")}
                  />
                </button>
                {skipped ? (
                  <span className={cn("text-end text-xs leading-[1.45]", MUTED)}>Skipped</span>
                ) : (
                  <span className={cn("flex items-center gap-[7px]", confidenceTone(mapping.confidence))}>
                    <span className="h-1 w-7 overflow-hidden rounded-full bg-surface-muted" aria-hidden>
                      <motion.span
                        className={cn("block h-full rounded-full", meterTone(mapping.confidence))}
                        initial={{ width: 0 }}
                        animate={{ width: mapping.resolved ? `${mapping.confidence}%` : 0 }}
                        transition={pickTransition(reduced, motionTokens.spring.smooth)}
                      />
                    </span>
                    <span className="flex items-baseline gap-[3px] text-xs leading-[1.45] font-medium">
                      <RollingNumber value={mapping.resolved ? mapping.confidence : 0} />%
                    </span>
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      <AnimatePresence>
        {openCol !== null && menuPos && (
          <motion.div
            role="listbox"
            aria-label={`Field for ${props.file.headers[openCol]}`}
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={pickTransition(reduced, motionTokens.spring.responsive)}
            style={{ top: menuPos.top, insetInlineStart: menuPos.insetStart, width: menuPos.width }}
            className="absolute z-30 grid rounded-[20px] border border-border bg-surface p-1.5 shadow-floating"
          >
            {[null, ...props.targets.map((t) => t.key)].map((key) => {
              const selected = props.mappings[openCol]?.targetKey === key;
              return (
                <button
                  key={key ?? "skip"}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => { props.onChange(openCol, key); setOpenCol(null); }}
                  className={cn(
                    "flex h-9 items-center justify-between gap-2 rounded-[14px] px-3 text-start text-[13px] outline-none transition-colors hover:bg-surface-muted focus-visible:bg-surface-muted",
                    selected && "bg-[color-mix(in_oklab,var(--accent)_12%,var(--surface))]",
                  )}
                >
                  <span className="truncate">{labelFor(key)}</span>
                  {selected && <Check size={14} className={cn("shrink-0", ACCENT_TEXT)} aria-hidden />}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
      <Footer>
        <SecondaryButton onClick={props.onBack}>
          <ArrowLeft size={16} className="rtl:-scale-x-100" aria-hidden /> Back
        </SecondaryButton>
        <PrimaryButton disabled={requiredMissing} onClick={props.onNext} className="ms-auto">
          Review rows <ArrowRight size={16} className="rtl:-scale-x-100" aria-hidden />
        </PrimaryButton>
      </Footer>
    </div>
  );
}
