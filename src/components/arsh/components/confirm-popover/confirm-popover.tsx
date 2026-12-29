import { AnimatePresence, animate, motion } from "motion/react";
import { Check } from "lucide-react";
import { useId } from "react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { CardFace } from "./card-face";
import { useConfirmPopover } from "./use-confirm-popover";
import type { ConfirmPopoverProps } from "./types";

export type {
  ConfirmPopoverAlign, ConfirmPopoverContext, ConfirmPopoverPhase,
  ConfirmPopoverProps, ConfirmPopoverSide, ConfirmPopoverTone,
} from "./types";

const DANGER = "oklch(from var(--danger) l calc(c * 1.17) 25)";
const MORPH = { type: "spring", stiffness: 340, damping: 27, mass: 1 } as const;

/**
 * A destructive button that grows into a small confirmation card, with the
 * consequence, optional type-to-confirm, progress on the Confirm button,
 * and a check or error before folding back.
 */
export function ConfirmPopover(props: ConfirmPopoverProps) {
  const {
    children, title, description, icon, confirmText,
    confirmLabel = "Delete", cancelLabel = "Cancel", pendingLabel = "Deleting",
    successLabel = "Deleted", errorTitle = "That didn't work", retryLabel = "Try again",
    tone = "danger", align = "start", disabled, className, style,
  } = props;
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const {
    view, phase, typed, setTyped, error, percent, geom, fill, shake, reduced, matched,
    rootRef, triggerRef, contentRef, inputRef, cancelRef, confirmRef,
    openCard, close, finishClose, doShake, runConfirm, matchedShare,
  } = useConfirmPopover(props);

  const expanded = view === "open";
  const surfaceSize = expanded
    ? { width: geom.cardW, height: geom.cardH, borderRadius: 22 }
    : { width: geom.tw, height: geom.th, borderRadius: 14 };
  const morph = pickTransition(reduced, view === "open" ? MORPH : motionTokens.spring.smooth);

  return (
    <div ref={rootRef} className={`relative inline-block font-sans ${className ?? ""}`} style={style}>
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={expanded}
        onClick={openCard}
        className="flex h-[38px] cursor-pointer items-center gap-2 rounded-[14px] border bg-surface px-4 text-[13px] font-medium whitespace-nowrap transition-colors focus-visible:shadow-[var(--focus-ring)] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
        style={{
          color: tone === "danger" ? DANGER : "var(--foreground)",
          borderColor: "color-mix(in oklab, var(--border) 55%, var(--surface))",
          opacity: view === "idle" ? 1 : 0,
          pointerEvents: view === "idle" ? undefined : "none",
        }}
      >
        {icon ? <span aria-hidden="true" className="flex shrink-0">{icon}</span> : null}
        <span><bdi>{children}</bdi></span>
      </button>

      <span role="status" aria-live="polite" className="sr-only">
        {phase === "working"
          ? percent === null ? pendingLabel : `${pendingLabel}, ${percent} percent`
          : phase === "success" ? successLabel
            : phase === "error" && error ? `${String(errorTitle)}. ${error}` : ""}
      </span>

      <AnimatePresence>
        {view !== "idle" ? (
          <motion.div
            key="surface"
            role={expanded ? "alertdialog" : undefined}
            aria-modal={expanded ? false : undefined}
            aria-labelledby={expanded ? `cp-title-${uid}` : undefined}
            aria-describedby={expanded && description ? `cp-desc-${uid}` : undefined}
            aria-busy={phase === "working"}
            initial={{ width: geom.tw, height: geom.th, borderRadius: 14, x: geom.shift }}
            animate={{ ...surfaceSize, x: geom.shift }}
            exit={{ opacity: 0, transition: { duration: 0.08 } }}
            transition={morph}
            onAnimationComplete={() => {
              if (view === "closing") finishClose();
            }}
            onKeyDown={(e) => {
              if (e.key !== "Tab" || !expanded) return;
              const stops = [inputRef.current, cancelRef.current, confirmRef.current]
                .filter((el): el is HTMLInputElement | HTMLButtonElement => Boolean(el) && !el?.disabled);
              if (!stops.length) return;
              const idx = stops.indexOf(document.activeElement as never);
              const next = e.shiftKey
                ? stops[(idx <= 0 ? stops.length : idx) - 1]
                : stops[(idx + 1) % stops.length];
              e.preventDefault();
              next?.focus();
            }}
            className="absolute z-50 overflow-hidden border transition-colors duration-200"
            style={{
              insetInlineEnd: align === "end" ? 0 : undefined,
              insetInlineStart: align === "center"
                ? `calc(50% - ${geom.cardW / 2}px)`
                : align === "start" ? 0 : undefined,
              ...(geom.up ? { bottom: 0 } : { top: 0 }),
              backgroundColor: view === "success"
                ? "color-mix(in oklab, var(--success) 10%, var(--surface))"
                : "var(--surface-raised)",
              borderColor: view === "success"
                ? "color-mix(in oklab, var(--success) 30%, var(--surface))"
                : "var(--border)",
              boxShadow: expanded ? "var(--shadow-floating)" : "none",
            }}
          >
            <motion.div animate={shake} className="absolute inset-0">
              <div
                ref={contentRef}
                inert={!expanded}
                className="absolute start-0"
                style={{
                  width: geom.cardW,
                  ...(geom.up ? { bottom: 0 } : { top: 0 }),
                  opacity: expanded ? 1 : 0,
                  filter: expanded ? "blur(0px)" : "blur(4px)",
                  transform: expanded ? "translateY(0)" : `translateY(${geom.up ? -6 : 6}px)`,
                  transition: reduced ? "none" : "opacity 180ms ease 60ms, filter 180ms ease 60ms, transform 220ms ease 60ms",
                  pointerEvents: expanded ? undefined : "none",
                }}
              >
                <CardFace
                  title={title}
                  description={description}
                  confirmText={confirmText}
                  typed={typed}
                  matched={matched}
                  phase={phase}
                  error={error}
                  errorTitle={errorTitle}
                  confirmLabel={confirmLabel}
                  cancelLabel={cancelLabel}
                  pendingLabel={pendingLabel}
                  retryLabel={retryLabel}
                  percent={percent}
                  fill={fill}
                  tone={tone}
                  reduced={reduced}
                  titleId={`cp-title-${uid}`}
                  descId={`cp-desc-${uid}`}
                  inputId={`cp-input-${uid}`}
                  inputRef={inputRef}
                  cancelRef={cancelRef}
                  confirmRef={confirmRef}
                  onTyped={(value) => {
                    setTyped(value);
                    if (phase !== "working") {
                      animate(fill, matchedShare(value) >= 1 ? 1 : 0, pickTransition(reduced, motionTokens.spring.snappy));
                    }
                  }}
                  onCancel={() => close("cancel")}
                  onConfirm={() => void runConfirm()}
                  onLockedSubmit={() => {
                    doShake();
                    inputRef.current?.focus();
                  }}
                />
              </div>
              <div
                aria-hidden="true"
                className="absolute inset-0 flex items-center justify-center gap-2 text-[13px] font-medium whitespace-nowrap"
                style={{
                  opacity: view === "success" ? 1 : 0,
                  transition: "opacity 160ms ease",
                  color: "oklch(from var(--success) calc(l * 0.92) calc(c * 1.25) h)",
                  pointerEvents: "none",
                }}
              >
                <motion.span
                  initial={false}
                  animate={{ rotate: view === "success" ? 0 : -40, scale: view === "success" ? 1 : 0.6 }}
                  transition={pickTransition(reduced, motionTokens.spring.snappy)}
                  className="flex"
                >
                  <Check size={16} strokeWidth={1.5} />
                </motion.span>
                <bdi>{successLabel}</bdi>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
