import { useEffect, useRef, useState } from "react";
import { MONTHS } from "./cohort-data";
import type { CohortSegment } from "./types";

export interface Cursor {
  row: number;
  col: number;
}

/** Container-measured chart geometry; mirrors cleanly under dir="rtl". */
export function useChartGeometry(segment: CohortSegment) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(1050);
  const [rtl, setRtl] = useState(false);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const measure = () => {
      setWidth(el.clientWidth);
      setRtl(getComputedStyle(el).direction === "rtl");
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const compact = width < 560;
  const labelW = compact ? 57 : 137;
  const rowH = compact ? 22 : 28;
  const pitch = compact ? 24 : 30;
  const cellW = (width - labelW - (MONTHS - 1) * 2) / MONTHS;
  const rows = segment.cohorts.length + 1;
  const axisBaseline = 1 + rows * pitch + (compact ? 16 : 19);
  const height = axisBaseline + (compact ? 6 : 19);
  const plotTop = compact ? 4 : 10;
  const plotH = compact ? 300 : 380;
  const x = (col: number) => {
    const start = labelW + col * (cellW + 2);
    return rtl ? width - labelW - col * (cellW + 2) - cellW : start;
  };
  const centerX = (col: number) => x(col) + cellW / 2;
  const yFor = (value: number) => plotTop + (100 - value) * (plotH / 100);

  const cellAt = (clientX: number, clientY: number): Cursor | null => {
    const rect = wrapRef.current?.getBoundingClientRect();
    if (!rect) return null;
    const px = clientX - rect.left;
    const py = clientY - rect.top;
    const row = Math.floor((py - 1) / pitch);
    if (row < 0 || row >= segment.cohorts.length) return null;
    const logical = rtl ? width - px : px;
    const col = Math.floor((logical - labelW) / (cellW + 2));
    if (col < 0 || col >= MONTHS) return null;
    return segment.cohorts[row]!.retained[col] == null ? null : { row, col };
  };

  return {
    wrapRef,
    width,
    rtl,
    compact,
    labelW,
    rowH,
    pitch,
    cellW,
    axisBaseline,
    height,
    x,
    centerX,
    yFor,
    cellAt,
  };
}
