import { useId } from "react";
import { motion, type MotionValue } from "motion/react";

/**
 * Polished-steel padlock drawing in a 132 x 193.6 unit box.
 * Steel tones come from foundation neutral tokens, swapped for dark mode
 * through CSS variables so the same gradients serve both themes.
 */
export interface LockArtProps {
  /** Shackle travel: 0 = open and raised, 1 = seated in the body. */
  shackleY: MotionValue<number>;
  shackleRotate: MotionValue<number>;
  shackleScaleX: MotionValue<number>;
  /** Extra finger-follow offset while dragging the shackle. */
  dragY: MotionValue<number>;
  locked: boolean;
  /** 0..1 keyhole light strength (breathes while locked). */
  glow: MotionValue<number>;
  /** Horizontal sheen position in unit space. */
  sheenX: MotionValue<number>;
  sheenOpacity: number;
  /** Increments on every lock so the ring pulse replays. */
  pulseKey: number;
  reduced: boolean;
}

const BODY_PATH =
  "M28.6 96.8 H101.4 A17.6 17.6 0 0 1 121 114.4 V162.8 A24.2 24.2 0 0 1 96.8 187 H35.2 A24.2 24.2 0 0 1 11 162.8 V114.4 A17.6 17.6 0 0 1 28.6 96.8 Z";
const CHAMFER_PATH =
  "M28.6 100.6 H101.4 A13.8 13.8 0 0 1 117.2 114.4 V162.8 A20.4 20.4 0 0 1 96.8 183.2 H35.2 A20.4 20.4 0 0 1 14.8 162.8 V114.4 A13.8 13.8 0 0 1 28.6 100.6 Z";
const SHACKLE_PATH = "M32 120 V58 A33 33 0 0 1 98 58 V112";
const KEYHOLE_STEM = "M63.4 144.6 H68.6 L70.1 155.6 H61.9 Z";

export function LockArt({
  shackleY,
  shackleRotate,
  shackleScaleX,
  dragY,
  locked,
  glow,
  sheenX,
  sheenOpacity,
  pulseKey,
  reduced,
}: LockArtProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const id = (name: string) => `pad-${name}-${uid}`;
  return (
    <svg
      viewBox="0 0 132 193.6"
      className="block h-auto w-full overflow-visible [--pad-edge:var(--neutral-7)] [--pad-hi:var(--neutral-2)] [--pad-key:color-mix(in_oklab,var(--pad-accent)_55%,white)] [--pad-hole:var(--neutral-10)] [--pad-line:var(--neutral-8)] [--pad-low:var(--neutral-6)] [--pad-mid:var(--neutral-5)] dark:[--pad-edge:var(--neutral-8)] dark:[--pad-hi:var(--neutral-5)] dark:[--pad-key:color-mix(in_oklab,var(--pad-accent)_82%,white)] dark:[--pad-hole:var(--neutral-11)] dark:[--pad-line:var(--neutral-11)] dark:[--pad-low:var(--neutral-8)] dark:[--pad-mid:var(--neutral-7)]"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={id("body")} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="var(--pad-edge)" />
          <stop offset="0.16" stopColor="var(--pad-mid)" />
          <stop offset="0.42" stopColor="var(--pad-hi)" />
          <stop offset="0.58" stopColor="var(--pad-mid)" />
          <stop offset="0.82" stopColor="var(--pad-low)" />
          <stop offset="1" stopColor="var(--pad-edge)" />
        </linearGradient>
        <linearGradient id={id("shade")} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="var(--pad-hi)" stopOpacity="0.55" />
          <stop offset="0.35" stopColor="var(--pad-hi)" stopOpacity="0" />
          <stop offset="1" stopColor="var(--pad-hole)" stopOpacity="0.16" />
        </linearGradient>
        <linearGradient id={id("bar")} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="var(--pad-edge)" />
          <stop offset="0.25" stopColor="var(--pad-mid)" />
          <stop offset="0.45" stopColor="var(--pad-hi)" />
          <stop offset="0.68" stopColor="var(--pad-low)" />
          <stop offset="1" stopColor="var(--pad-edge)" />
        </linearGradient>
        <linearGradient id={id("plate")} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="var(--pad-hi)" />
          <stop offset="0.55" stopColor="var(--pad-mid)" />
          <stop offset="1" stopColor="var(--pad-low)" />
        </linearGradient>
        <radialGradient id={id("esc")} cx="0.42" cy="0.38" r="0.85">
          <stop offset="0" stopColor="var(--pad-hi)" />
          <stop offset="0.7" stopColor="var(--pad-mid)" />
          <stop offset="1" stopColor="var(--pad-low)" />
        </radialGradient>
        <linearGradient id={id("sheen")} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="var(--pad-hi)" stopOpacity="0" />
          <stop offset="0.5" stopColor="var(--pad-hi)" stopOpacity="0.5" />
          <stop offset="1" stopColor="var(--pad-hi)" stopOpacity="0" />
        </linearGradient>
        <pattern id={id("grain")} width="6" height="2.3" patternUnits="userSpaceOnUse">
          <rect width="6" height="0.8" fill="var(--pad-line)" opacity="0.26" />
          <rect y="1.15" width="6" height="0.55" fill="var(--pad-hi)" opacity="0.3" />
        </pattern>
        <clipPath id={id("bodyClip")}>
          <path d={BODY_PATH} />
        </clipPath>
        <filter id={id("soft")} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="3.2" />
        </filter>
        <filter id={id("glowBlur")} x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation="2.6" />
        </filter>
      </defs>

      {/* Floor shadow */}
      <ellipse cx="66" cy="187" rx="56" ry="8.5" fill="var(--pad-hole)" opacity="0.1" filter={`url(#${id("soft")})`} />

      {/* Top plate and shackle holes */}
      <rect x="14.3" y="88" width="103.4" height="15.5" rx="7.7" fill={`url(#${id("plate")})`} stroke="var(--pad-edge)" strokeWidth="0.8" />
      <ellipse cx="32" cy="90.6" rx="9.3" ry="3.3" fill="var(--pad-hole)" />
      <ellipse cx="98" cy="90.6" rx="9.3" ry="3.3" fill="var(--pad-hole)" />
      <motion.ellipse
        cx="65"
        cy="94"
        rx="42"
        ry="5"
        fill="var(--pad-hole)"
        filter={`url(#${id("soft")})`}
        animate={{ opacity: locked ? 0.22 : 0 }}
        transition={{ duration: reduced ? 0.12 : 0.3 }}
      />

      {/* Shackle: edge, body and core strokes for a cylindrical bar */}
      <motion.g
        style={{
          y: shackleY,
          rotate: shackleRotate,
          scaleX: shackleScaleX,
          transformOrigin: "32px 97px",
        }}
      >
        <motion.g style={{ y: dragY }}>
          <path d={SHACKLE_PATH} fill="none" stroke="var(--pad-edge)" strokeWidth="14.4" strokeLinecap="round" />
          <path d={SHACKLE_PATH} fill="none" stroke={`url(#${id("bar")})`} strokeWidth="13.2" strokeLinecap="round" />
          <path
            d={SHACKLE_PATH}
            fill="none"
            stroke="var(--pad-hi)"
            strokeWidth="4.2"
            strokeLinecap="round"
            className="opacity-30 dark:opacity-70"
            transform="translate(-1.6 -1.1)"
          />
          <path d="M92 104.5 H104" stroke="var(--pad-edge)" strokeWidth="1.3" opacity="0.55" />
        </motion.g>
      </motion.g>

      {/* Body front (covers the leg bottoms) */}
      <path d={BODY_PATH} fill={`url(#${id("body")})`} stroke="var(--pad-edge)" strokeWidth="0.9" />
      <g clipPath={`url(#${id("bodyClip")})`}>
        <rect x="11" y="96.8" width="110" height="90.2" fill={`url(#${id("grain")})`} />
        <rect x="11" y="96.8" width="110" height="90.2" fill={`url(#${id("shade")})`} />
        <motion.rect
          x="0"
          y="96.8"
          width="48"
          height="90.2"
          fill={`url(#${id("sheen")})`}
          style={{ x: sheenX }}
          animate={{ opacity: sheenOpacity }}
          transition={{ duration: 0.25 }}
        />
      </g>
      <path d={CHAMFER_PATH} fill="none" stroke="var(--pad-hi)" strokeWidth="0.9" opacity="0.65" />

      {/* Escutcheon and keyhole */}
      <circle cx="66" cy="145.2" r="16.5" fill={`url(#${id("esc")})`} stroke="var(--pad-edge)" strokeWidth="0.6" strokeOpacity="0.6" />
      <g fill="var(--pad-hole)" opacity="0.9">
        <circle cx="66" cy="142.3" r="5.1" />
        <path d={KEYHOLE_STEM} />
      </g>
      <motion.g fill="var(--pad-accent)" filter={`url(#${id("glowBlur")})`} style={{ opacity: glow }}>
        <circle cx="66" cy="142.3" r="5.1" />
        <path d={KEYHOLE_STEM} />
      </motion.g>
      <motion.g fill="var(--pad-key)" style={{ opacity: glow }}>
        <circle cx="66" cy="142.3" r="5.1" />
        <path d={KEYHOLE_STEM} />
      </motion.g>
      {locked && !reduced ? (
        <motion.circle
          key={pulseKey}
          cx="66"
          cy="145.2"
          fill="none"
          stroke="var(--pad-accent)"
          strokeWidth="1.6"
          initial={{ r: 17, opacity: 0.55 }}
          animate={{ r: 36, opacity: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        />
      ) : null}
    </svg>
  );
}
