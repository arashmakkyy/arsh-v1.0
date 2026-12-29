"use client";

import type { CSSProperties, ReactNode } from "react";
import { motion } from "motion/react";
import { MASK_REPEAT, MASK_SIZE, paperMask } from "./tear";
import { useTicketTear } from "./use-tear";

export interface TicketTearLabels {
  tornAnnouncement: string;
}

const DEFAULT_LABELS: TicketTearLabels = { tornAnnouncement: "Stub torn off" };

export interface TicketTearProps {
  /** The main ticket body. */
  children: ReactNode;
  /** The stub at the inline end of the perforation. */
  stub: ReactNode;
  /** Controlled torn state. Back to false puts a fresh stub on. */
  torn?: boolean;
  defaultTorn?: boolean;
  /** Called once the stub comes off. */
  onTornChange?: (torn: boolean) => void;
  /** Stub width in px. */
  stubWidth?: number;
  /** Accessible name of the stub control. */
  label?: string;
  labels?: Partial<TicketTearLabels>;
  className?: string;
  /** Inline styles on the root. Set --ticket-paper to change the paper color. */
  style?: CSSProperties;
}

const PAPER = "var(--ticket-paper, var(--surface))";
const RIM = "color-mix(in oklab, var(--foreground) 14%, var(--surface))";
const SHADOW = "drop-shadow(0 1px 2px color-mix(in oklab, var(--foreground) 12%, transparent))";

export function TicketTear({
  children,
  stub,
  torn,
  defaultTorn = false,
  onTornChange,
  stubWidth = 104,
  label = "Tear off stub",
  labels,
  className,
  style,
}: TicketTearProps) {
  const text = { ...DEFAULT_LABELS, ...labels };
  const {
    rootRef,
    rtl,
    phase,
    announced,
    stubW,
    bodyClipPath,
    bodyRimClipPath,
    restClipPath,
    flapClipPath,
    flapRimClipPath,
    flapOrigin,
    rimOpacity,
    flapX,
    flapY,
    flapRot,
    flapOpacity,
    reduced,
    onPointerDown,
    onPointerMove,
    endDrag,
    onKeyDown,
  } = useTicketTear({ torn, defaultTorn, onTornChange, stubWidth });

  const maskStyle = (perfFromStart: boolean): CSSProperties => ({
    maskImage: paperMask(perfFromStart),
    maskSize: MASK_SIZE,
    maskRepeat: MASK_REPEAT,
    maskComposite: "intersect",
    WebkitMaskImage: paperMask(perfFromStart),
    WebkitMaskSize: MASK_SIZE,
    WebkitMaskRepeat: MASK_REPEAT,
  });

  const paperRadius = (end: boolean): CSSProperties =>
    end
      ? { borderStartEndRadius: 20, borderEndEndRadius: 20 }
      : { borderStartStartRadius: 20, borderEndStartRadius: 20 };

  const stubPaper = (flap: boolean) => (
    <>
      <motion.div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          ...paperRadius(true),
          ...maskStyle(!rtl),
          background: RIM,
          clipPath: flap ? flapRimClipPath : "polygon(0px 0px, 0px 0px, 0px 0px)",
          opacity: reduced ? 0 : rimOpacity,
        }}
      />
      <motion.div
        className="absolute inset-0"
        style={{
          ...paperRadius(true),
          ...maskStyle(!rtl),
          background: PAPER,
          clipPath: flap ? flapClipPath : restClipPath,
        }}
      >
        <div className="h-full ps-[5px]">{stub}</div>
      </motion.div>
    </>
  );

  return (
    <div ref={rootRef} className={`relative flex w-full ${className ?? ""}`} style={style}>
      <div className="relative z-0 min-w-0 flex-1" style={{ marginInlineEnd: -10, filter: SHADOW }}>
        <motion.div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            ...paperRadius(false),
            ...maskStyle(rtl),
            background: RIM,
            clipPath: bodyRimClipPath,
            opacity: reduced ? 0 : rimOpacity,
          }}
        />
        <motion.div
          className="absolute inset-0"
          style={{
            ...paperRadius(false),
            ...maskStyle(rtl),
            background: PAPER,
            clipPath: bodyClipPath,
          }}
        />
        <div className="relative">{children}</div>
      </div>

      {phase !== "gone" ? (
        <div
          role="button"
          tabIndex={0}
          aria-label={label}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onKeyDown={onKeyDown}
          className="relative z-10 shrink-0 cursor-grab touch-none select-none outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:cursor-grabbing"
          style={{ width: stubW, filter: SHADOW }}
        >
          <div className="absolute inset-0">{stubPaper(false)}</div>
          <motion.div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              x: reduced ? 0 : flapX,
              y: reduced ? 0 : flapY,
              rotate: reduced ? 0 : flapRot,
              opacity: flapOpacity,
              transformOrigin: flapOrigin,
            }}
          >
            {stubPaper(true)}
          </motion.div>
        </div>
      ) : (
        <div aria-hidden="true" className="shrink-0" style={{ width: stubW }} />
      )}

      <span aria-live="polite" className="sr-only">
        {announced ? text.tornAnnouncement : ""}
      </span>
    </div>
  );
}
