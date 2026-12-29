import { Check, ChevronDown, Copy, Link } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, type KeyboardEvent, type RefObject } from "react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { ACCENT_INK, FaceStack, SUCCESS_TEXT } from "./parts";
import type { ShareSheetAccess, ShareSheetLabels } from "./types";

export interface AccessGroupProps {
  link: string;
  access: ShareSheetAccess[];
  accessValue: string;
  accessOpen: boolean;
  copied: boolean;
  reduced: boolean;
  labels: Required<ShareSheetLabels>;
  copyRef: RefObject<HTMLButtonElement | null>;
  onCopy: () => void;
  onToggleAccess: () => void;
  onPickAccess: (value: string) => void;
}

function AccessText({ option }: { option?: ShareSheetAccess }) {
  return (
    <span className="min-w-0 flex-1">
      <span className="block truncate text-[13px] leading-[1.45] font-medium text-foreground">
        <bdi>{option?.label}</bdi>
      </span>
      <span className="block truncate text-xs leading-[1.45] text-secondary">
        <bdi>{option?.description}</bdi>
      </span>
    </span>
  );
}

export function AccessGroup(props: AccessGroupProps) {
  const { labels, access, accessValue, accessOpen } = props;
  const current = access.find((a) => a.value === accessValue) ?? access[0];
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const displayLink = props.link.replace(/^https?:\/\//, "");

  useEffect(() => {
    if (accessOpen) {
      const idx = Math.max(0, access.findIndex((a) => a.value === accessValue));
      optionRefs.current[idx]?.focus();
    }
    // Focus only when the list opens, not on every selection change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accessOpen]);

  const onOptionKey = (e: KeyboardEvent, index: number) => {
    const last = access.length - 1;
    let next: number | null = null;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") next = index === last ? 0 : index + 1;
    if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = index === 0 ? last : index - 1;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = last;
    if (next !== null) {
      e.preventDefault();
      optionRefs.current[next]?.focus();
    }
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      props.onToggleAccess();
      triggerRef.current?.focus();
    }
  };

  return (
    <div className="overflow-hidden rounded-[18px] bg-surface-muted">
      <div className="flex h-12 items-center gap-2.5 ps-3.5 pe-2">
        <Link size={16} strokeWidth={1.5} aria-hidden="true" className="shrink-0 text-secondary" />
        <span dir="ltr" className="min-w-0 flex-1 truncate text-[13px] leading-[1.45] text-secondary">
          {displayLink}
        </span>
        <button
          ref={props.copyRef}
          type="button"
          aria-label={labels.copyLink}
          onClick={props.onCopy}
          className={`flex h-8 w-24 shrink-0 cursor-pointer items-center justify-center rounded-[13px] border border-border-subtle text-[13px] leading-[1.45] font-medium transition-colors focus-visible:shadow-[var(--focus-ring)] focus-visible:outline-none ${
            props.copied ? `bg-surface-muted ${SUCCESS_TEXT}` : "bg-surface text-foreground hover:bg-surface-muted"
          }`}
        >
          <FaceStack
            active={props.copied ? 1 : 0}
            faces={[
              <>
                <Copy size={14} strokeWidth={1.5} aria-hidden="true" />
                {labels.copy}
              </>,
              <>
                <Check size={14} strokeWidth={2} aria-hidden="true" />
                {labels.copied}
              </>,
            ]}
          />
        </button>
      </div>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={accessOpen}
        onClick={props.onToggleAccess}
        className="flex w-full cursor-pointer items-center gap-2.5 border-t border-[color-mix(in_oklab,var(--border)_55%,var(--surface))] px-3.5 py-[7px] text-start focus-visible:shadow-[var(--focus-ring)] focus-visible:outline-none"
      >
        <span className="flex size-4 shrink-0 items-center justify-center text-secondary">
          {current?.icon}
        </span>
        <AccessText option={current} />
        <ChevronDown
          size={16}
          strokeWidth={1.5}
          aria-hidden="true"
          className={`shrink-0 text-secondary transition-transform duration-200 ${accessOpen ? "rotate-180" : ""}`}
        />
      </button>
      <AnimatePresence initial={false}>
        {accessOpen && (
          <motion.div
            key="access-list"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={pickTransition(props.reduced, motionTokens.spring.smooth)}
            className="overflow-hidden"
          >
            <div role="listbox" aria-label={labels.whoCanOpen} className="flex flex-col px-1.5 pb-1.5">
              {access.map((option, i) => {
                const selected = option.value === accessValue;
                return (
                  <button
                    key={option.value}
                    ref={(el) => { optionRefs.current[i] = el; }}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => props.onPickAccess(option.value)}
                    onKeyDown={(e) => onOptionKey(e, i)}
                    className={`flex cursor-pointer items-center gap-2.5 rounded-[14px] p-2 text-start focus-visible:shadow-[var(--focus-ring)] focus-visible:outline-none ${ACCENT_INK} ${
                      selected
                        ? "bg-[color-mix(in_oklab,var(--accent)_9%,var(--surface))]"
                        : "hover:bg-[color-mix(in_oklab,var(--foreground)_4%,transparent)]"
                    }`}
                  >
                    <span className="flex size-4 shrink-0 items-center justify-center text-secondary">
                      {option.icon}
                    </span>
                    <AccessText option={option} />
                    {selected && (
                      <Check size={16} strokeWidth={2} aria-hidden="true" className="shrink-0 text-[var(--ss-ink)]" />
                    )}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
