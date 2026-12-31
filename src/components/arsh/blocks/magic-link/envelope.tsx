import { motion, useReducedMotion } from "motion/react";

/**
 * Sealing envelope, 76x62 at rest. Plays once per send (~0.8s): the letter
 * drops in, the flap folds shut, a success check settles. Reduced motion
 * renders the sealed end state.
 */
export function Envelope({ playKey }: { playKey: number }) {
  const reduced = useReducedMotion();
  const t = (delay: number, duration = 0.35) =>
    reduced ? { duration: 0 } : { delay, duration, ease: [0.22, 1, 0.36, 1] as const };
  return (
    <svg
      key={playKey}
      viewBox="0 0 64 52"
      width={76}
      height={62}
      aria-hidden="true"
      className="mx-auto block"
    >
      <defs>
        <clipPath id="arsh-magic-link-env-clip">
          <rect x="4.75" y="18.75" width="54.5" height="30.5" rx="5" />
        </clipPath>
      </defs>
      <rect x="4.75" y="18.75" width="54.5" height="30.5" rx="5" className="fill-surface-muted" />
      <motion.path
        d="M5.5 19.25 32 3.75l26.5 15.5Z"
        className="fill-surface-muted stroke-[color:color-mix(in_oklab,var(--border-strong)_40%,var(--border))]"
        strokeWidth="1.5"
        strokeLinejoin="round"
        initial={reduced ? false : { opacity: 1 }}
        animate={{ opacity: 0 }}
        transition={t(0.42, 0.18)}
      />
      <motion.g
        clipPath="url(#arsh-magic-link-env-clip)"
        initial={reduced ? false : { y: -17 }}
        animate={{ y: 0 }}
        transition={t(0.05, 0.45)}
      >
        <rect x="12.75" y="21.75" width="38.5" height="26" rx="3" className="fill-surface stroke-[color:color-mix(in_oklab,var(--border-strong)_40%,var(--border))]" strokeWidth="1.5" />
        <path d="M18.5 28h12" className="stroke-foreground" strokeWidth="2" strokeLinecap="round" fill="none" />
        <path d="M18.5 33h27M18.5 37.5h20" className="stroke-[color:color-mix(in_oklab,var(--border-strong)_40%,var(--border))]" strokeWidth="2" strokeLinecap="round" fill="none" />
      </motion.g>
      <path d="M0 18.75 32 33l32-14.25V52H0Z" className="fill-surface" />
      <path
        d="M4.75 19.5 32 33l27.25-13.5"
        className="stroke-[color:color-mix(in_oklab,var(--border-strong)_40%,var(--border))]"
        strokeWidth="1.5"
        strokeLinejoin="round"
        fill="none"
      />
      <motion.path
        d="M5.5 19.25 32 36l26.5-16.75Z"
        className="fill-surface stroke-[color:color-mix(in_oklab,var(--border-strong)_40%,var(--border))]"
        strokeWidth="1.5"
        strokeLinejoin="round"
        style={{ transformOrigin: "32px 19.25px" }}
        initial={reduced ? false : { scaleY: 0, opacity: 0 }}
        animate={{ scaleY: 1, opacity: 1 }}
        transition={t(0.42, 0.3)}
      />
      <rect x="4.75" y="18.75" width="54.5" height="30.5" rx="5" fill="none" className="stroke-[color:color-mix(in_oklab,var(--border-strong)_40%,var(--border))]" strokeWidth="1.5" />
      <motion.g
        style={{ transformOrigin: "53px 43px" }}
        initial={reduced ? false : { scale: 0.4, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={t(0.62, 0.28)}
      >
        <circle cx="53" cy="43" r="8.25" className="fill-[color:var(--success)] stroke-surface dark:fill-[color:color-mix(in_oklab,var(--success)_62%,black)]" strokeWidth="2.5" />
        <path
          d="m49.6 43.1 2.3 2.3 4.5-4.6"
          fill="none"
          className="stroke-white"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </motion.g>
    </svg>
  );
}
