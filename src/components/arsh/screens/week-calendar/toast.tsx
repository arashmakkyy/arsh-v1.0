import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "./motion";
export type ToastState = { message: string; run?: () => void } | null;
export function Toast({ toast, undoLabel }: { toast: ToastState; undoLabel: string }) {
  const reduced = useReducedMotion();
  return (
    <AnimatePresence>
      {toast && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
          transition={pickTransition(reduced, motionTokens.spring.snappy)}
          className="absolute bottom-5 start-1/2 z-[70] flex -translate-x-1/2 items-center gap-3 rounded-full bg-foreground py-2 pe-2 ps-4 text-[13px] text-background shadow-[var(--shadow-floating)] rtl:translate-x-1/2">
          {toast.message}
          {toast.run && (
            <button type="button" onClick={toast.run} className="rounded-full bg-background/15 px-3 py-1 font-medium">{undoLabel}</button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
