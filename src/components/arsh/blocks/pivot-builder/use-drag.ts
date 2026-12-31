import { useRef, useState, type DragEvent } from "react";
import { fieldById } from "./engine";
import type { Lane, PivotChip, PivotField, PivotLayout } from "./types";

export interface DragPayload { field: string; fromLane?: Lane; chipId?: string }

interface Options {
  layout: PivotLayout;
  fields: PivotField[];
  moveTo: (base: PivotLayout, payload: DragPayload, lane: Lane, index?: number) => PivotLayout | null;
  commit: (next: PivotLayout, message: string) => void;
  removeChip: (lane: Lane, chip: PivotChip) => void;
}

export function usePivotDrag({ layout, fields, moveTo, commit, removeChip }: Options) {
  const [preview, setPreview] = useState<PivotLayout | null>(null);
  const [dragLane, setDragLane] = useState<Lane | null>(null);
  const dragRef = useRef<DragPayload | null>(null);
  const droppedRef = useRef(false);

  const dragProps = (payload: DragPayload) => ({
    draggable: true,
    onDragStart: (e: DragEvent) => {
      dragRef.current = payload;
      droppedRef.current = false;
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", payload.field);
    },
    onDragEnd: () => {
      if (payload.chipId && payload.fromLane && !droppedRef.current) {
        const chip = layout[payload.fromLane].find((c) => c.id === payload.chipId);
        if (chip) removeChip(payload.fromLane, chip);
      }
      dragRef.current = null;
      setPreview(null);
      setDragLane(null);
    },
  });

  const laneDropProps = (lane: Lane) => ({
    onDragOver: (e: DragEvent<HTMLDivElement>) => {
      const payload = dragRef.current;
      if (!payload) return;
      const chips = [...e.currentTarget.querySelectorAll<HTMLElement>("[data-chip]")];
      const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
      let index = chips.length;
      for (let i = 0; i < chips.length; i++) {
        const r = chips[i]!.getBoundingClientRect();
        if (rtl ? e.clientX > r.left + r.width / 2 : e.clientX < r.left + r.width / 2) { index = i; break; }
      }
      const next = moveTo(layout, payload, lane, index);
      if (next) { e.preventDefault(); setDragLane(lane); setPreview(next); }
    },
    onDragLeave: () => { setDragLane(null); setPreview(null); },
    onDrop: (e: DragEvent) => {
      e.preventDefault();
      droppedRef.current = true;
      if (preview) commit(preview, `${fieldById(fields, dragRef.current?.field ?? "").label} moved to ${lane}`);
      setDragLane(null);
    },
  });

  return { preview, dragLane, dragProps, laneDropProps, clearPreview: () => setPreview(null) };
}
