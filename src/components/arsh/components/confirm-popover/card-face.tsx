import { AnimatePresence, motion, useTransform, type MotionValue } from "motion/react";
import { CircleAlert } from "lucide-react";
import type { ReactNode, RefObject } from "react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import type { ConfirmPopoverPhase, ConfirmPopoverTone } from "./types";

export interface CardFaceProps {
  title: ReactNode;
  description?: ReactNode;
  confirmText?: string;
  typed: string;
  matched: boolean;
  phase: ConfirmPopoverPhase;
  error: string | null;
  errorTitle: ReactNode;
  confirmLabel: string;
  cancelLabel: string;
  pendingLabel: string;
  retryLabel: string;
  percent: number | null;
  fill: MotionValue<number>;
  tone: ConfirmPopoverTone;
  reduced: boolean;
  titleId: string;
  descId: string;
  inputId: string;
  inputRef: RefObject<HTMLInputElement | null>;
  cancelRef: RefObject<HTMLButtonElement | null>;
  confirmRef: RefObject<HTMLButtonElement | null>;
  onTyped: (value: string) => void;
  onCancel: () => void;
  onConfirm: () => void;
  onLockedSubmit: () => void;
}

const DANGER = "oklch(from var(--danger) l calc(c * 1.17) 25)";

export function CardFace(props: CardFaceProps) {
  const {
    title, description, confirmText, typed, matched, phase, error, errorTitle,
    confirmLabel, cancelLabel, pendingLabel, retryLabel, percent, fill, tone,
    reduced, titleId, descId, inputId, inputRef, cancelRef, confirmRef,
    onTyped, onCancel, onConfirm, onLockedSubmit,
  } = props;
  const working = phase === "working";
  const locked = Boolean(confirmText) && !matched && phase !== "error";
  const fillWidth = useTransform(fill, (v) => `${Math.min(1, Math.max(0, v)) * 100}%`);
  const fillColor = tone === "danger" ? "var(--cp-fill)" : "var(--foreground)";
  const label = working
    ? percent === null ? pendingLabel : `${pendingLabel} ${percent}%`
    : phase === "error" ? retryLabel : confirmLabel;
  const spring = pickTransition(reduced, motionTokens.spring.smooth);

  return (
    <div className="p-4 font-sans">
      <h2 id={titleId} className="font-display text-[15px] leading-[1.1] font-medium tracking-[-0.03em] text-foreground">
        <bdi>{title}</bdi>
      </h2>
      {description ? (
        <p id={descId} className="mt-1 text-[13px] leading-[1.45] text-[var(--text-secondary)]">
          <bdi>{description}</bdi>
        </p>
      ) : null}

      {confirmText ? (
        <div className="mt-3.5">
          <label htmlFor={inputId} className="block text-xs leading-[1.45] text-[var(--text-secondary)]">
            <bdi>
              Type{" "}
              <span className="font-mono text-[11.4px] font-medium text-foreground">{confirmText}</span>{" "}
              to confirm
            </bdi>
          </label>
          <input
            ref={inputRef}
            id={inputId}
            type="text"
            value={typed}
            disabled={working}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            placeholder={confirmText}
            aria-invalid={typed.length > 0 && !matched}
            onChange={(e) => onTyped(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== "Enter") return;
              e.preventDefault();
              if (matched && !working) onConfirm();
              else if (!working) onLockedSubmit();
            }}
            className="mt-1.5 h-10 w-full rounded-xl border bg-surface px-3 font-mono text-[13px] text-foreground outline-none transition-colors placeholder:text-[var(--text-muted)] disabled:opacity-60"
            style={{
              borderColor:
                typed.length > 0 && !matched
                  ? `color-mix(in oklab, ${DANGER} 55%, var(--border))`
                  : "var(--border-strong)",
            }}
          />
        </div>
      ) : null}

      <AnimatePresence initial={false}>
        {phase === "error" && error !== null ? (
          <motion.div
            key="error"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={spring}
            className="overflow-hidden"
          >
            <div
              role="alert"
              className="mt-3.5 flex gap-2 rounded-xl px-3 py-2.5"
              style={{ backgroundColor: `color-mix(in oklab, ${DANGER} 9%, var(--surface))` }}
            >
              <CircleAlert
                size={15}
                strokeWidth={1.5}
                aria-hidden="true"
                className="mt-px shrink-0"
                style={{ color: DANGER }}
              />
              <div className="min-w-0">
                <p className="text-[13px] leading-[1.35] font-medium" style={{ color: DANGER }}>
                  <bdi>{errorTitle}</bdi>
                </p>
                <p className="text-[13px] leading-[1.45] text-[var(--text-secondary)]">
                  <bdi>{error}</bdi>
                </p>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div className="mt-3.5 flex gap-2">
        <motion.button
          ref={cancelRef}
          type="button"
          disabled={working}
          onClick={onCancel}
          initial={false}
          animate={{
            flexGrow: working ? 0 : 0.88,
            opacity: working ? 0 : 1,
            marginInlineEnd: working ? -8 : 0,
          }}
          transition={spring}
          className="h-[38px] min-w-0 shrink basis-0 cursor-pointer overflow-hidden rounded-[14px] border border-[color-mix(in_oklab,var(--border)_55%,var(--surface))] bg-surface px-2 text-[13px] font-medium whitespace-nowrap text-foreground transition-colors hover:bg-surface-muted focus-visible:shadow-[var(--focus-ring)] focus-visible:outline-none disabled:cursor-default"
          style={{ pointerEvents: working ? "none" : undefined }}
        >
          <bdi>{cancelLabel}</bdi>
        </motion.button>
        <motion.button
          ref={confirmRef}
          type="button"
          aria-disabled={locked || working}
          onClick={() => {
            if (working) return;
            if (locked) onLockedSubmit();
            else onConfirm();
          }}
          initial={false}
          animate={{ flexGrow: working ? 1 : 1 }}
          transition={spring}
          className={`relative h-[38px] min-w-0 shrink basis-0 cursor-pointer overflow-hidden rounded-[14px] border px-2 text-[13px] font-medium whitespace-nowrap focus-visible:shadow-[var(--focus-ring)] focus-visible:outline-none ${
            tone === "danger"
              ? "[--cp-fill:var(--accent)] dark:[--cp-fill:oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)]"
              : ""
          }`}
          style={{
            borderColor: fillColor,
            backgroundColor: `color-mix(in oklab, ${fillColor} 45%, var(--surface))`,
            color: tone === "danger" ? "var(--control-thumb)" : "var(--background)",
          }}
        >
          <motion.span
            aria-hidden="true"
            className="absolute inset-y-0 start-0"
            style={{ width: fillWidth, backgroundColor: fillColor }}
          />
          <span className="relative"><bdi>{label}</bdi></span>
        </motion.button>
      </div>
    </div>
  );
}
