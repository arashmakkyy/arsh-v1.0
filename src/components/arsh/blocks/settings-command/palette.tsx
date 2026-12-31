import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, CornerDownLeft, LoaderCircle } from "lucide-react";
import { cn } from "./cn";
import { ACCENT_BG, ACCENT_SOFT, ACCENT_TEXT, FLOAT_SHADOW, FOCUS, KBD, MUTED, NAV_INK } from "./controls";
import type { SettingDefinition } from "./data";
import { SettingIcon } from "./icons";
import { motionTokens, pickTransition } from "./motion";

export interface PaletteProps {
  open: boolean;
  query: string;
  results: SettingDefinition[];
  activeIndex: number;
  suggested: boolean;
  onQuery: (next: string) => void;
  onActive: (index: number) => void;
  onPick: (setting: SettingDefinition) => void;
  onClose: () => void;
}

export function Palette({ open, query, results, activeIndex, suggested, onQuery, onActive, onPick, onClose }: PaletteProps) {
  const reduced = useReducedMotion();
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open ]);

  useEffect(() => {
    listRef.current?.children[activeIndex]?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  const active = results[activeIndex];
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0.01 : 0.18 }}
            onPointerDown={onClose}
            className="absolute inset-0 z-40 bg-[color:color-mix(in_oklab,var(--background)_55%,transparent)]"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Search settings"
            initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.98, y: -4 }}
            transition={pickTransition(reduced, motionTokens.spring.responsive)}
            className={cn(
              "absolute start-[max(12px,calc(50%-280px))] top-[13px] z-50 w-[560px] max-w-[calc(100%-24px)] overflow-hidden rounded-[14px] border border-border bg-surface dark:bg-surface-raised",
              FLOAT_SHADOW,
            )}
          >
            <div className="flex h-[46px] items-center gap-2 ps-[13px] pe-3">
              <SettingIcon name="search" className={cn("size-4 shrink-0", MUTED)} />
              <input
                ref={inputRef}
                type="text"
                role="combobox"
                aria-expanded="true"
                aria-controls="sc-results"
                aria-activedescendant={active ? `sc-result-${active.id}` : undefined}
                aria-label="Search settings"
                value={query}
                placeholder="Search settings"
                onChange={(e) => onQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") { e.preventDefault(); onActive(Math.min(results.length - 1, activeIndex + 1)); }
                  if (e.key === "ArrowUp") { e.preventDefault(); onActive(Math.max(0, activeIndex - 1)); }
                  if (e.key === "Enter" && active) { e.preventDefault(); onPick(active); }
                  if (e.key === "Escape") { e.preventDefault(); onClose(); }
                }}
                className="h-full min-w-0 flex-1 bg-transparent text-[13px] leading-[18.85px] outline-none placeholder:text-[color:color-mix(in_oklab,var(--foreground)_56%,var(--surface))]"
              />
              <kbd className={cn(KBD, MUTED)}>Esc</kbd>
            </div>
            <div className="p-1.5">
              {suggested && results.length > 0 && (
                <p className={cn("px-2 pt-1 pb-[6px] text-xs leading-[17.4px]", MUTED)}>Suggested</p>
              )}
              {results.length === 0 ? (
                <p className={cn("px-2 py-6 text-center text-xs leading-[17.4px]", MUTED)}>
                  No settings match “<bdi dir="auto">{query}</bdi>”.
                </p>
              ) : (
                <ul ref={listRef} id="sc-results" role="listbox" aria-label="Settings" className="relative max-h-[312px] overflow-y-auto">
                  {results.map((setting, index) => {
                    const isActive = index === activeIndex;
                    return (
                      <li
                        key={setting.id}
                        id={`sc-result-${setting.id}`}
                        role="option"
                        aria-selected={isActive}
                        onPointerEnter={() => onActive(index)}
                        onClick={() => onPick(setting)}
                        className="relative flex h-[52px] cursor-pointer items-center gap-3 rounded-[9px] px-[10px] py-[7px]"
                      >
                        {isActive && (
                          <motion.span
                            layoutId="sc-result-highlight"
                            transition={pickTransition(reduced, motionTokens.spring.snappy)}
                            className={cn("absolute inset-0 rounded-[9px]", ACCENT_SOFT)}
                          />
                        )}
                        <SettingIcon name={setting.icon} className={cn("relative size-4 shrink-0", isActive ? ACCENT_TEXT : NAV_INK)} />
                        <span className="relative min-w-0 flex-1">
                          <span className="block truncate text-xs leading-[17.4px] font-medium">
                            <bdi dir="auto">{setting.label}</bdi>
                          </span>
                          <span className={cn("block truncate text-xs leading-[17.4px]", MUTED)}>
                            <bdi dir="auto">{setting.description}</bdi>
                          </span>
                        </span>
                        <span className={cn("relative flex w-4 shrink-0 justify-center", ACCENT_TEXT)}>
                          {isActive && <CornerDownLeft size={14} strokeWidth={1.5} className="rtl:-scale-x-100" aria-hidden="true" />}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
              <div className={cn("flex items-center gap-4 px-2 pt-2 pb-[7px] text-xs leading-[17.4px] @max-[480px]:hidden", MUTED)}>
                <span className="flex items-center gap-1">
                  <kbd className={KBD}>↑</kbd>
                  <kbd className={KBD}>↓</kbd>
                  <span className="ms-1">Move</span>
                </span>
                <span className="flex items-center gap-1">
                  <kbd className={KBD}>↵</kbd>
                  <span className="ms-1">Jump to setting</span>
                </span>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export type SaveState = "idle" | "saving" | "saved" | "error";

interface SaveBarProps {
  count: number;
  state: SaveState;
  onDiscard: () => void;
  onSave: () => void;
}

export function SaveBar({ count, state, onDiscard, onSave }: SaveBarProps) {
  const reduced = useReducedMotion();
  const visible = count > 0 || state === "saving" || state === "saved" || state === "error";
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-[19px] z-40 flex justify-center px-4">
      <AnimatePresence>
        {visible && (
          <motion.div
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.95 }}
            transition={pickTransition(reduced, motionTokens.spring.responsive)}
            className={cn(
              "pointer-events-auto flex h-[42px] items-center gap-1 rounded-full border border-border bg-surface py-1 ps-4 pe-1 dark:bg-surface-raised",
              FLOAT_SHADOW,
            )}
          >
            {state === "saved" ? (
              <span className="flex items-center gap-2 pe-3 text-xs leading-[17.4px] font-medium">
                <Check size={14} strokeWidth={1.5} className="text-success" aria-hidden="true" />
                Settings saved
              </span>
            ) : (
              <>
                <span className="me-2 text-xs leading-[17.4px] font-medium whitespace-nowrap">
                  <bdi dir="ltr">{count}</bdi> unsaved {count === 1 ? "change" : "changes"}
                </span>
                <button
                  type="button"
                  onClick={onDiscard}
                  disabled={state === "saving"}
                  className={cn(
                    "h-8 cursor-pointer rounded-[13px] px-3 text-[13px] leading-[18.85px] font-medium transition-colors duration-150 hover:bg-[color:color-mix(in_oklab,var(--foreground)_4%,var(--surface))] disabled:opacity-50",
                    NAV_INK,
                    FOCUS,
                  )}
                >
                  Discard
                </button>
                <button
                  type="button"
                  onClick={onSave}
                  disabled={state === "saving"}
                  className={cn(
                    "flex h-8 min-w-[56px] cursor-pointer items-center justify-center gap-1.5 rounded-[13px] px-3 text-[13px] leading-[18.85px] font-medium text-white transition-opacity duration-150 disabled:opacity-80",
                    ACCENT_BG,
                    FOCUS,
                  )}
                >
                  {state === "saving" && (
                    <LoaderCircle size={14} strokeWidth={1.5} className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
                  )}
                  {state === "saving" ? "Saving" : state === "error" ? "Retry" : "Save"}
                </button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
