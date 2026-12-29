"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { defaultCell, photoIndex, type CellRange } from "./engine";
import { OpenPhoto, Tile, type OpenState } from "./parts";
import { useBoard } from "./use-board";
import type { InfiniteMoodboardProps, MoodboardPhoto } from "./types";

export function InfiniteMoodboard({
  photos,
  cellSize,
  onFocusChange,
  label = "Moodboard",
  aspectRatio = "16 / 11",
  className,
  style,
}: InfiniteMoodboardProps) {
  const reduced = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const tileEls = useRef(new Map<string, HTMLButtonElement>());
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [range, setRange] = useState<CellRange>({ c0: -1, c1: 4, r0: -1, r1: 3 });
  const [open, setOpen] = useState<OpenState | null>(null);
  const [grabbing, setGrabbing] = useState(false);
  const cell = cellSize ?? defaultCell(size.w || 720);
  const openRef = useRef(open);
  openRef.current = open;

  const { cam, paint, glideTo, handlers } = useBoard({
    photos,
    cell,
    size,
    reduced,
    isOpen: open !== null,
    rootRef,
    tileEls,
    setSize,
    setRange,
    setGrabbing,
  });

  useEffect(() => { paint(); }, [paint, size, range]);

  const registerTile = useCallback((key: string, el: HTMLButtonElement | null) => {
    if (el) tileEls.current.set(key, el);
    else tileEls.current.delete(key);
  }, []);

  const openTile = useCallback(
    (photo: MoodboardPhoto, key: string, el: HTMLButtonElement) => {
      const root = rootRef.current;
      if (!root || openRef.current) return;
      const r = el.getBoundingClientRect();
      const rr = root.getBoundingClientRect();
      setOpen({ photo, key, closing: false, from: { x: r.x - rr.x, y: r.y - rr.y, w: r.width, h: r.height } });
      onFocusChange?.(photo);
    },
    [onFocusChange],
  );

  const closePhoto = useCallback(() => {
    setOpen((prev) => {
      if (!prev || prev.closing) return prev;
      const el = tileEls.current.get(prev.key);
      const root = rootRef.current;
      if (!el || !root) return null;
      const r = el.getBoundingClientRect();
      const rr = root.getBoundingClientRect();
      return { ...prev, closing: true, from: { x: r.x - rr.x, y: r.y - rr.y, w: r.width, h: r.height } };
    });
  }, []);

  const finishClose = useCallback(() => {
    const key = openRef.current?.key;
    setOpen(null);
    onFocusChange?.(null);
    if (key) tileEls.current.get(key)?.focus({ preventScroll: true });
  }, [onFocusChange]);

  const focusTile = useCallback(
    (el: HTMLButtonElement) => {
      const root = rootRef.current;
      if (!root || openRef.current) return;
      const r = el.getBoundingClientRect();
      const rr = root.getBoundingClientRect();
      const cx = r.x - rr.x + r.width / 2;
      const cy = r.y - rr.y + r.height / 2;
      if (cx < 0 || cy < 0 || cx > rr.width || cy > rr.height)
        glideTo(cam.current.x + cx - rr.width / 2, cam.current.y + cy - rr.height / 2);
    },
    [cam, glideTo],
  );

  const tiles = useMemo(() => {
    const out: { key: string; col: number; row: number; photo: MoodboardPhoto }[] = [];
    for (let row = range.r0; row <= range.r1; row++)
      for (let col = range.c0; col <= range.c1; col++) {
        const photo = photos[photoIndex(col, row, photos.length)];
        if (photo) out.push({ key: `${col}:${row}`, col, row, photo });
      }
    return out;
  }, [range, photos]);

  const openTarget = useMemo(() => {
    if (!open) return null;
    const pad = Math.min(40, size.w * 0.06);
    const scale = Math.min((size.w - pad * 2) / open.photo.width, (size.h - 80) / open.photo.height);
    const w = open.photo.width * scale;
    const h = open.photo.height * scale;
    return { x: (size.w - w) / 2, y: (size.h - h) / 2, w, h };
  }, [open, size]);

  return (
    <div
      ref={rootRef}
      role="region"
      aria-roledescription="pannable board"
      aria-label={label}
      className={`relative w-full touch-none overflow-hidden bg-background select-none ${grabbing ? "cursor-grabbing" : "cursor-grab"} ${className ?? ""}`}
      style={{ aspectRatio, ...style }}
      {...handlers}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) { closePhoto(); return; }
        const rtl = rootRef.current && getComputedStyle(rootRef.current).direction === "rtl";
        const dir = rtl ? -1 : 1;
        const baseX = cam.current.tx ?? cam.current.x;
        const baseY = cam.current.ty ?? cam.current.y;
        if (e.key === "ArrowRight") glideTo(baseX + cell * dir, baseY);
        else if (e.key === "ArrowLeft") glideTo(baseX - cell * dir, baseY);
        else if (e.key === "ArrowDown") glideTo(baseX, baseY + cell);
        else if (e.key === "ArrowUp") glideTo(baseX, baseY - cell);
        else return;
        e.preventDefault();
      }}
    >
      <motion.div
        className="absolute inset-0"
        animate={open && !open.closing ? { opacity: 0.45, filter: "blur(3px)", scale: 0.99 } : { opacity: 1, filter: "blur(0px)", scale: 1 }}
        transition={pickTransition(reduced, { duration: motionTokens.duration.considered, ease: motionTokens.ease.standard })}
      >
        {tiles.map(({ key, col, row, photo }) => (
          <Tile
            key={key}
            tileKey={key}
            col={col}
            row={row}
            photo={photo}
            cell={cell}
            hidden={open?.key === key && !open.closing}
            tabbable={!open}
            register={registerTile}
            onOpen={openTile}
            onFocusTile={focusTile}
          />
        ))}
      </motion.div>
      {open && openTarget ? (
        <OpenPhoto open={open} target={openTarget} reduced={reduced} onClose={closePhoto} onClosed={finishClose} />
      ) : null}
    </div>
  );
}
