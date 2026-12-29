import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, Info, LoaderCircle } from "lucide-react";
import { twMerge } from "tailwind-merge";
import { motionTokens, pickTransition } from "./motion";

export type PayState = "idle" | "processing" | "paid" | "error";

export function PayButton({
  state,
  text,
  disabled,
  submit,
  onClick,
}: {
  state: PayState;
  text: string;
  disabled?: boolean;
  submit?: boolean;
  onClick?: () => void;
}) {
  const reduced = useReducedMotion();
  return (
    <button
      type={submit ? "submit" : "button"}
      onClick={onClick}
      disabled={disabled || state === "processing" || state === "paid"}
      aria-live="polite"
      className={twMerge(
        "flex h-[42px] w-full items-center justify-center gap-2 rounded-[14px] bg-accent px-[18px] text-[13px] font-medium text-[var(--control-thumb)] transition-[filter,opacity,transform] hover:brightness-[1.06] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:scale-[0.99] dark:bg-[oklch(from_var(--accent)_max(l,min(calc(l+0.08),0.63))_c_h)]",
        (disabled || state === "paid") && "opacity-55 hover:brightness-100",
        state === "processing" && "opacity-90",
      )}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={state}
          initial={{ opacity: 0, y: reduced ? 0 : 6, filter: reduced ? "none" : "blur(3px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: reduced ? 0 : -6, filter: reduced ? "none" : "blur(3px)" }}
          transition={pickTransition(reduced, {
            duration: motionTokens.duration.standard,
            ease: motionTokens.ease.enter,
          })}
          className="flex items-center gap-2"
        >
          {state === "processing" ? (
            <>
              <LoaderCircle
                size={18}
                aria-hidden="true"
                className={reduced ? "animate-[spin_1.6s_linear_infinite]" : "animate-spin"}
              />
              <span className="sr-only">{text}</span>
            </>
          ) : state === "paid" ? (
            <>
              <Check size={16} aria-hidden="true" />
              <span>{text}</span>
            </>
          ) : (
            <>
              <Info size={16} aria-hidden="true" />
              <span dir="ltr" className="[unicode-bidi:isolate]">
                {text}
              </span>
            </>
          )}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
