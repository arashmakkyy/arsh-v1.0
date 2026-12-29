import { motion } from "motion/react";
import { X } from "lucide-react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";

const BACK_FILL =
  "oklch(from var(--foreground) calc(clamp(0.24, l + 0.11, 0.34)) 0 0)";
const FRONT_FILL =
  "linear-gradient(180deg, oklch(from var(--foreground) calc(clamp(0.3, l + 0.17, 0.42)) 0 0 / 0.5), oklch(from var(--foreground) calc(clamp(0.2, l + 0.06, 0.3)) 0 0 / 0.62))";

export function FolderBack({ open, reduced }: { open: boolean; reduced: boolean | null }) {
  return (
    <motion.svg
      aria-hidden="true"
      viewBox="0 0 188 134"
      className="absolute bottom-[52px] start-[calc(50%-94px)] z-0 h-[134px] w-[188px]"
      animate={{ scaleY: open ? 1.04 : 1 }}
      transition={pickTransition(reduced, motionTokens.spring.gentle, motionTokens.reduced.instant)}
      style={{ transformOrigin: "50% 100%" }}
    >
      <path
        d="M18 134 Q0 134 0 116 V18 Q0 0 18 0 H58 Q72 0 76 10 L79 16 H170 Q188 16 188 34 V116 Q188 134 170 134 Z"
        fill={BACK_FILL}
      />
    </motion.svg>
  );
}

export function FolderFront({ open, reduced }: { open: boolean; reduced: boolean | null }) {
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute bottom-[52px] start-[calc(50%-98px)] z-20 h-[108px] w-[196px] rounded-t-[14px] rounded-b-[18px] backdrop-blur-[16px] backdrop-saturate-[1.2] shadow-[inset_0_1px_0_oklch(from_var(--background)_l_c_h/0.25),0_18px_36px_oklch(from_var(--foreground)_l_c_h/0.22)]"
      style={{ background: FRONT_FILL, transformOrigin: "50% 100%", transformPerspective: 520 }}
      animate={{ rotateX: open ? -34 : 0 }}
      transition={pickTransition(
        reduced,
        { type: "spring", stiffness: 260, damping: 19 },
        motionTokens.reduced.instant,
      )}
    />
  );
}

export function FolderLabel({ label, count }: { label: string; count: number }) {
  return (
    <p className="absolute inset-x-0 bottom-0 text-center">
      <bdi className="block text-[13px] leading-[19px] font-medium text-foreground">{label}</bdi>
      <span className="block text-[12px] leading-[17px] text-[var(--text-secondary)]">
        <bdi>{count} files</bdi>
      </span>
    </p>
  );
}

export function PreviewChrome({
  title,
  reduced,
  closeRef,
  onClose,
}: {
  title: string;
  reduced: boolean | null;
  closeRef: React.RefObject<HTMLButtonElement | null>;
  onClose: () => void;
}) {
  return (
    <motion.div
      role="dialog"
      aria-label={title}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={pickTransition(reduced, { duration: 0.22 }, motionTokens.reduced.fade)}
      className="absolute inset-0 z-40 bg-background/60 backdrop-blur-[8px]"
      onClick={onClose}
    >
      <p className="absolute inset-x-0 bottom-[31px] text-center text-[13px] leading-[19px] font-medium text-foreground">
        <bdi>{title}</bdi>
      </p>
      <button
        ref={closeRef}
        type="button"
        aria-label="Close preview"
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
        className="absolute top-3 end-3 flex h-8 w-8 cursor-pointer items-center justify-center rounded-[13px] bg-surface text-foreground shadow-[0_0_0_1px_var(--border)] outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <X size={16} strokeWidth={1.5} />
      </button>
    </motion.div>
  );
}
