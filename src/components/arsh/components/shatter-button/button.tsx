import {
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from "react";
import { motion } from "motion/react";
import { motionTokens } from "../../lib/motion-tokens";
import { ShatterContext } from "./context";

export interface ShatterButtonProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "onClick"
> {
  /** Resting label. */
  children?: ReactNode;
  /** Label while waiting for the second press. */
  confirmLabel?: ReactNode;
  /** Ask for a second press first. Set false to break on the first press. */
  confirm?: boolean;
  /** Milliseconds before an unconfirmed press resets. */
  timeout?: number;
  /** Called when the action is confirmed, just before the content breaks. */
  onConfirm?: () => void;
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
}

export function ShatterButton({
  children = "Delete",
  confirmLabel = "Confirm",
  confirm = true,
  timeout = 3000,
  onConfirm,
  onClick,
  onBlur,
  onKeyDown,
  className,
  type = "button",
  disabled,
  ...rest
}: ShatterButtonProps) {
  const ctx = useContext(ShatterContext);
  const [armed, setArmed] = useState(() => Boolean(ctx?.broken));
  const timer = useRef<number | undefined>(undefined);

  const disarm = useCallback(() => {
    setArmed(false);
    window.clearTimeout(timer.current);
  }, []);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (disabled) return;
    if (confirm && !armed) {
      setArmed(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setArmed(false), timeout);
      return;
    }
    window.clearTimeout(timer.current);
    onConfirm?.();
    if (ctx) {
      const rect = event.currentTarget.getBoundingClientRect();
      const point =
        event.detail === 0
          ? { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 }
          : { x: event.clientX, y: event.clientY };
      ctx.requestShatter(point);
    }
  };

  return (
    <>
      <button
        {...rest}
        type={type}
        disabled={disabled}
        data-armed={armed || undefined}
        onClick={handleClick}
        onBlur={(e) => {
          disarm();
          onBlur?.(e);
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape" && armed) disarm();
          onKeyDown?.(e);
        }}
        className={`inline-flex h-8 cursor-pointer items-center justify-center gap-2 rounded-[13px] border px-3 text-[13px] leading-[18.85px] font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 ${
          armed
            ? "border-accent bg-accent text-control-thumb hover:border-accent-strong hover:bg-accent-strong dark:border-[oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)] dark:bg-[oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)]"
            : "border-border-subtle bg-surface text-foreground hover:border-border-strong hover:bg-surface-muted"
        } ${className ?? ""}`}
      >
        <span className="grid">
          <motion.span
            aria-hidden={armed || undefined}
            className="col-start-1 row-start-1"
            animate={{ opacity: armed ? 0 : 1, y: armed ? -6 : 0 }}
            transition={{ duration: 0.16, ease: motionTokens.ease.standard }}
          >
            {children}
          </motion.span>
          <motion.span
            aria-hidden={!armed || undefined}
            className="col-start-1 row-start-1"
            animate={{ opacity: armed ? 1 : 0, y: armed ? 0 : 6 }}
            transition={{ duration: 0.16, ease: motionTokens.ease.standard }}
          >
            {confirmLabel}
          </motion.span>
        </span>
      </button>
      <span aria-live="polite" className="sr-only">
        {armed ? "Press again to confirm." : ""}
      </span>
    </>
  );
}
