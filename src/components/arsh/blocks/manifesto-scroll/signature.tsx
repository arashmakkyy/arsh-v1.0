import { motion, useTransform, type MotionValue } from "motion/react";
import type { ManifestoSignatory } from "./types";

/** Hand-drawn signature stroke, drawn by scroll progress at the end. */
const SIGNATURE_PATH =
  "M8 58 C 16 26, 34 8, 42 30 C 48 46, 40 74, 30 70 C 22 66, 36 36, 52 34 C 62 33, 60 54, 68 54 C 76 54, 78 36, 86 36 C 94 36, 90 54, 98 54 C 106 54, 110 30, 118 30 C 124 30, 120 56, 128 56 C 138 56, 144 22, 152 14 C 158 8, 160 24, 154 44 C 150 58, 146 66, 152 60 C 162 50, 172 38, 182 40 C 190 42, 186 54, 196 54 C 210 54, 222 40, 236 42 C 252 44, 262 50, 296 38";

interface SignatureProps {
  /** Smoothed scroll progress, 0..1. */
  progress: MotionValue<number>;
  signatory: ManifestoSignatory;
  signedLabel: string;
}

export function Signature({ progress, signatory, signedLabel }: SignatureProps) {
  const drawn = useTransform(progress, [0.83, 0.97], [0, 1]);
  const pathOpacity = useTransform(drawn, (v) => (v > 0 ? 1 : 0));
  const signerOpacity = useTransform(progress, [0.93, 0.97], [0, 1]);
  const signerY = useTransform(progress, [0.93, 0.97], [8, 0]);

  return (
    <footer className="grid gap-2">
      <svg
        className="block w-[clamp(150px,26cqw,230px)] text-foreground"
        viewBox="0 0 304 80"
        role="img"
        aria-label={`${signedLabel}, ${signatory.name}`}
      >
        <motion.path
          d={SIGNATURE_PATH}
          fill="none"
          stroke="currentColor"
          strokeWidth={2.4}
          strokeLinecap="round"
          style={{ pathLength: drawn, opacity: pathOpacity }}
        />
      </svg>
      <motion.p
        className="grid w-fit gap-[2px] text-start"
        style={{ opacity: signerOpacity, y: signerY }}
      >
        <bdi dir="auto" className="text-[13px] leading-[18.85px] font-medium tracking-[-0.07px] text-foreground">
          {signatory.name}
        </bdi>
        {signatory.role ? (
          <bdi dir="auto" className="text-[12px] leading-[17.4px] tracking-[-0.07px] text-[color:var(--text-muted)]">
            {signatory.role}
          </bdi>
        ) : null}
      </motion.p>
    </footer>
  );
}
