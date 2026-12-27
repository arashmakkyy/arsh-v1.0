import { useId, useRef } from "react";
import type { KeyboardEvent } from "react";
import { motion } from "motion/react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import type { ActionMorphChoices } from "./types";
import type { LogicalDirection } from "./direction";

export interface MorphChoicesProps {
  choices: ActionMorphChoices;
  value?: string;
  disabled?: boolean;
  reduced: boolean;
  direction: LogicalDirection;
  onChange: (value: string) => void;
}

/** Pill radio group with logical arrow navigation and a gliding selection pill. */
export function MorphChoices({
  choices,
  value,
  disabled = false,
  reduced,
  direction,
  onChange,
}: MorphChoicesProps) {
  const labelId = useId();
  const pillId = useId();
  const buttons = useRef<Array<HTMLButtonElement | null>>([]);
  const { options } = choices;

  if (options.length === 0) return null;

  const checkedIndex = value === undefined ? -1 : options.indexOf(value);
  const tabbableIndex = checkedIndex >= 0 ? checkedIndex : 0;

  const move = (index: number, offset: number) => {
    const count = options.length;
    const next = (((index + offset) % count) + count) % count;
    const option = options[next];
    if (option === undefined) return;
    onChange(option);
    buttons.current[next]?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (disabled) return;
    const forward = direction === "rtl" ? -1 : 1;
    switch (event.key) {
      case "ArrowRight":
        event.preventDefault();
        move(index, forward);
        break;
      case "ArrowLeft":
        event.preventDefault();
        move(index, -forward);
        break;
      case "ArrowDown":
        event.preventDefault();
        move(index, 1);
        break;
      case "ArrowUp":
        event.preventDefault();
        move(index, -1);
        break;
      case "Home":
        event.preventDefault();
        move(0, 0);
        break;
      case "End":
        event.preventDefault();
        move(options.length - 1, 0);
        break;
      default:
        break;
    }
  };

  return (
    <div className="grid gap-1.5 px-0.5">
      <span id={labelId} className="text-xs text-muted">
        {choices.label}
      </span>
      <div
        role="radiogroup"
        aria-labelledby={labelId}
        className="grid rounded-pill bg-[color-mix(in_oklab,var(--foreground)_5%,transparent)] p-[3px]"
        style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
      >
        {options.map((option, index) => {
          const checked = value === option;
          return (
            <button
              key={option}
              ref={(node) => {
                buttons.current[index] = node;
              }}
              type="button"
              role="radio"
              aria-checked={checked}
              disabled={disabled}
              tabIndex={index === tabbableIndex ? 0 : -1}
              onClick={() => onChange(option)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className="relative grid h-[30px] cursor-pointer touch-manipulation place-items-center rounded-pill border-0 bg-transparent px-1.5 font-sans text-xs font-medium text-secondary outline-none transition-colors duration-[var(--duration-fast)] ease-standard focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-outline)] disabled:cursor-default aria-checked:text-foreground motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground"
            >
              {checked ? (
                <motion.span
                  layoutId={pillId}
                  aria-hidden="true"
                  className="absolute inset-0 rounded-pill bg-surface-raised shadow-[var(--shadow-resting),inset_0_0_0_1px_var(--border)]"
                  transition={pickTransition(
                    reduced,
                    motionTokens.spring.responsive,
                    motionTokens.reduced.instant,
                  )}
                />
              ) : null}
              <span className="relative overflow-hidden text-ellipsis whitespace-nowrap">{option}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
