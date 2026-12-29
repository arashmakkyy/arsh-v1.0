"use client";

import { motion } from "motion/react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { cellLayout } from "./engine";
import type { MoodboardPhoto } from "./types";

export interface OpenState {
  photo: MoodboardPhoto;
  key: string;
  from: { x: number; y: number; w: number; h: number };
  closing: boolean;
}

const FOCUS =
  "outline-none focus-visible:shadow-[var(--focus-ring)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:[outline-color:var(--focus-outline)]";

interface TileProps {
  tileKey: string;
  col: number;
  row: number;
  photo: MoodboardPhoto;
  cell: number;
  hidden: boolean;
  tabbable: boolean;
  register: (key: string, el: HTMLButtonElement | null) => void;
  onOpen: (photo: MoodboardPhoto, key: string, el: HTMLButtonElement) => void;
  onFocusTile: (el: HTMLButtonElement) => void;
}

export function Tile({ tileKey, col, row, photo, cell, hidden, tabbable, register, onOpen, onFocusTile }: TileProps) {
  const lay = cellLayout(col, row, cell, photo);
  return (
    <button
      ref={(el) => register(tileKey, el)}
      type="button"
      data-col={col}
      data-row={row}
      aria-label={photo.alt}
      tabIndex={tabbable ? 0 : -1}
      className={`absolute top-0 overflow-hidden rounded-[10px] bg-surface-muted p-0 ${FOCUS}`}
      style={{
        width: lay.width,
        height: lay.height,
        insetInlineStart: 0,
        visibility: hidden ? "hidden" : "visible",
      }}
      onFocus={(e) => onFocusTile(e.currentTarget)}
      onClick={(e) => onOpen(photo, tileKey, e.currentTarget)}
    >
      <img
        src={photo.src}
        alt=""
        draggable={false}
        className="pointer-events-none block h-full w-full object-cover opacity-0 transition-opacity duration-300"
        onLoad={(e) => { e.currentTarget.style.opacity = "1"; }}
        ref={(el) => { if (el?.complete) el.style.opacity = "1"; }}
      />
    </button>
  );
}

interface OpenPhotoProps {
  open: OpenState;
  target: { x: number; y: number; w: number; h: number };
  reduced: boolean | null;
  onClose: () => void;
  onClosed: () => void;
}

export function OpenPhoto({ open, target, reduced, onClose, onClosed }: OpenPhotoProps) {
  const atTarget = { x: target.x, y: target.y, width: target.w, height: target.h, borderRadius: 18 };
  const atTile = { x: open.from.x, y: open.from.y, width: open.from.w, height: open.from.h, borderRadius: 10 };
  return (
    <motion.button
      type="button"
      aria-label={`Close ${open.photo.alt}`}
      autoFocus
      className={`absolute top-0 z-[2] overflow-hidden bg-surface-muted p-0 shadow-[0_16px_36px_-10px_oklch(0%_0_0/0.16),0_2px_6px_-2px_oklch(0%_0_0/0.05)] ${FOCUS}`}
      style={{ insetInlineStart: 0 }}
      initial={reduced ? { ...atTarget, opacity: 0 } : { ...atTile, opacity: 1 }}
      animate={open.closing ? (reduced ? { ...atTarget, opacity: 0 } : { ...atTile, opacity: 1 }) : { ...atTarget, opacity: 1 }}
      transition={pickTransition(reduced, motionTokens.spring.gentle)}
      onClick={onClose}
      onAnimationComplete={() => { if (open.closing) onClosed(); }}
    >
      <img
        src={open.photo.src}
        alt=""
        draggable={false}
        className="pointer-events-none block h-full w-full object-cover"
      />
    </motion.button>
  );
}
