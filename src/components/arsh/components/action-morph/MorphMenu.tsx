import { useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { motion } from "motion/react";
import { X } from "lucide-react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import type { ActionMorphAction } from "./types";
import { IconButton } from "./IconButton";

export interface MorphMenuProps {
  titleId: string;
  label: string;
  actions: ActionMorphAction[];
  initialIndex: number;
  reduced: boolean;
  closeLabel: string;
  onClose: () => void;
  onSelect: (action: ActionMorphAction, index: number) => void;
}

function clampIndex(index: number, count: number) {
  if (count <= 0) return 0;
  return Math.min(Math.max(index, 0), count - 1);
}

/** Quick-action menu with roving focus, a gliding highlight, and staggered rows. */
export function MorphMenu({
  titleId,
  label,
  actions,
  initialIndex,
  reduced,
  closeLabel,
  onClose,
  onSelect,
}: MorphMenuProps) {
  const highlightId = useId();
  const items = useRef<Array<HTMLButtonElement | null>>([]);
  const [activeIndex, setActiveIndex] = useState(() => clampIndex(initialIndex, actions.length));
  const count = actions.length;

  useEffect(() => {
    if (count === 0) return;
    items.current[clampIndex(initialIndex, count)]?.focus();
  }, []);

  const focusAt = (index: number) => {
    if (count === 0) return;
    const next = ((index % count) + count) % count;
    setActiveIndex(next);
    items.current[next]?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (count === 0) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      focusAt(activeIndex + 1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      focusAt(activeIndex - 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      focusAt(0);
    } else if (event.key === "End") {
      event.preventDefault();
      focusAt(count - 1);
    }
  };

  return (
    <>
      <div className="flex min-h-9 items-center gap-1 ps-2.5">
        <h2 id={titleId} className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
          {label}
        </h2>
        <IconButton label={closeLabel} onClick={onClose}>
          <X size={16} strokeWidth={1.75} aria-hidden="true" />
        </IconButton>
      </div>

      <div role="menu" aria-labelledby={titleId} onKeyDown={handleKeyDown} className="relative grid gap-0.5">
        {actions.map((action, index) => {
          const active = index === activeIndex;
          return (
            <motion.button
              key={action.id}
              ref={(node) => {
                items.current[index] = node;
              }}
              type="button"
              role="menuitem"
              data-index={index}
              data-active={active ? "true" : undefined}
              aria-keyshortcuts={action.shortcut || undefined}
              tabIndex={active ? 0 : -1}
              onFocus={() => setActiveIndex(index)}
              onPointerEnter={() => setActiveIndex(index)}
              onClick={() => onSelect(action, index)}
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={pickTransition(
                reduced,
                { ...motionTokens.spring.smooth, delay: 0.03 + index * motionTokens.morph.stagger },
                motionTokens.reduced.fade,
              )}
              className="group relative flex w-full cursor-pointer touch-manipulation items-center gap-3 rounded-[18px] border-0 bg-transparent px-2.5 py-[9px] text-start font-sans text-sm text-inherit outline-none focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--focus-outline)]"
            >
              {active ? (
                <motion.span
                  layoutId={highlightId}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-[18px] bg-[color-mix(in_oklab,var(--foreground)_6.5%,transparent)]"
                  transition={pickTransition(
                    reduced,
                    motionTokens.spring.responsive,
                    motionTokens.reduced.instant,
                  )}
                />
              ) : null}
              <span
                aria-hidden="true"
                className="relative grid size-5 flex-none place-items-center text-secondary transition-colors duration-[var(--duration-fast)] ease-standard group-data-[active=true]:text-foreground motion-reduce:transition-none [&>svg]:size-[18px]"
              >
                {action.icon}
              </span>
              <span className="relative grid min-w-0 flex-1 gap-px">
                <span className="font-medium">{action.label}</span>
                {action.description ? (
                  <span className="text-xs text-secondary">{action.description}</span>
                ) : null}
              </span>
              {action.shortcut ? (
                <kbd
                  aria-hidden="true"
                  className="relative grid h-[22px] min-w-[22px] place-items-center rounded-[8px] border border-border px-1.5 font-sans text-xs text-muted"
                >
                  {action.shortcut.toUpperCase()}
                </kbd>
              ) : null}
            </motion.button>
          );
        })}
      </div>
    </>
  );
}
