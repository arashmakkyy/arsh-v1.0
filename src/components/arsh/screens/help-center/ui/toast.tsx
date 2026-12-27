import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CheckCircle2, X } from "lucide-react";
import { motionTokens, pickTransition } from "../motion";
import { focusRing } from "../classes";

export interface ToastState {
  id: number;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function Toast({
  toast,
  dismissLabel,
  onDismiss,
}: {
  toast: ToastState | null;
  dismissLabel: string;
  onDismiss: () => void;
}) {
  const reduced = useReducedMotion();
  return (
    <div className="pointer-events-none absolute bottom-4 end-4 z-[60] flex justify-end px-4">
      <AnimatePresence>
        {toast ? (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: reduced ? 0 : -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduced ? 0 : -6 }}
            transition={pickTransition(reduced, motionTokens.spring.smooth)}
            className="pointer-events-auto flex max-w-full items-center gap-3 rounded-pill bg-control-on py-2 pe-2 ps-4 text-sm font-medium text-control-glyph shadow-floating"
            role="status"
          >
            <CheckCircle2 className="size-4 shrink-0" aria-hidden />
            <span className="truncate">{toast.message}</span>
            {toast.actionLabel && toast.onAction ? (
              <button
                type="button"
                onClick={() => {
                  toast.onAction?.();
                  onDismiss();
                }}
                className={`shrink-0 rounded-pill bg-surface/20 px-3 py-1 font-semibold hover:bg-surface/30 ${focusRing}`}
              >
                {toast.actionLabel}
              </button>
            ) : null}
            <button type="button" aria-label={dismissLabel} onClick={onDismiss} className={`shrink-0 rounded-pill p-1 hover:bg-surface/20 ${focusRing}`}>
              <X className="size-4" aria-hidden />
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
