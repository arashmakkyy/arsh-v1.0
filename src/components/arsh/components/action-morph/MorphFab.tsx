import type { Ref } from "react";
import { motion } from "motion/react";
import { Plus } from "lucide-react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";

export interface MorphFabProps {
  label: string;
  successLabel?: string;
  done: boolean;
  expanded: boolean;
  disabled?: boolean;
  reduced: boolean;
  onOpen: () => void;
  buttonRef?: Ref<HTMLButtonElement>;
}

/** The resting 56px action button. A drawn check takes over after success, then the plus rotates back in. */
export function MorphFab({
  label,
  successLabel,
  done,
  expanded,
  disabled = false,
  reduced,
  onOpen,
  buttonRef,
}: MorphFabProps) {
  const accessibleLabel = done && successLabel ? `${label}, ${successLabel}` : label;

  return (
    <div className="grid size-14 place-items-center">
      <button
        ref={buttonRef}
        type="button"
        aria-label={accessibleLabel}
        aria-haspopup="menu"
        aria-expanded={expanded}
        disabled={disabled}
        onClick={onOpen}
        className="grid size-full cursor-pointer touch-manipulation place-items-center rounded-pill border-0 bg-transparent p-0 text-inherit outline-none focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[currentColor] disabled:cursor-not-allowed disabled:opacity-50"
      >
        <span className="inline-grid size-[22px] place-items-center" aria-hidden="true">
          <motion.span
            className="col-start-1 row-start-1 grid place-items-center"
            initial={false}
            animate={
              done
                ? { opacity: 0, scale: reduced ? 1 : 0.6, rotate: reduced ? 0 : -90 }
                : { opacity: 1, scale: 1, rotate: 0 }
            }
            transition={pickTransition(
              reduced,
              done
                ? { duration: motionTokens.duration.fast, ease: [...motionTokens.ease.exit] }
                : { ...motionTokens.spring.snappy, delay: 0.06 },
              motionTokens.reduced.instant,
            )}
          >
            <Plus size={20} strokeWidth={1.6} />
          </motion.span>

          <motion.span
            className="col-start-1 row-start-1 grid place-items-center"
            initial={false}
            animate={
              done
                ? { opacity: 1, scale: 1, rotate: 0 }
                : { opacity: 0, scale: reduced ? 1 : 0.7, rotate: reduced ? 0 : 45 }
            }
            transition={pickTransition(
              reduced,
              motionTokens.spring.snappy,
              motionTokens.reduced.instant,
            )}
          >
            <svg
              viewBox="0 0 24 24"
              width="20"
              height="20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <motion.path
                d="M5.5 12.5 9.7 16.7 18.5 7.5"
                initial={false}
                animate={{ pathLength: done ? 1 : 0 }}
                transition={pickTransition(
                  reduced,
                  done
                    ? {
                        duration: motionTokens.duration.standard,
                        ease: [...motionTokens.ease.enter],
                        delay: 0.05,
                      }
                    : { duration: motionTokens.duration.fast, ease: [...motionTokens.ease.exit] },
                  motionTokens.reduced.instant,
                )}
              />
            </svg>
          </motion.span>
        </span>
      </button>
    </div>
  );
}
