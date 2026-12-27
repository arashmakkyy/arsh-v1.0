"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { AnimatePresence, motion } from "motion/react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { styles } from "./agent-timeline.classes";
import { clamp } from "./format";
import type { AgentTimelineLabels } from "./labels";
import type { NormalizedRun, NormalizedSpan } from "./normalize";
import { CardContent } from "./timeline-card-content";

export interface TimelineCardProps {
  span: NormalizedSpan | null;
  run: NormalizedRun;
  labels: AgentTimelineLabels;
  rtl: boolean;
  reduced: boolean;
  time: number;
  rootRef: RefObject<HTMLElement | null>;
  spanElsRef: RefObject<Map<string, HTMLButtonElement>>;
}

const CARD_BORDER = 2;
const EDGE = 8;
const ABOVE_OFFSET = 7;
const BELOW_OFFSET = 9;
const ANCHOR_NUDGE = 12.75;

interface CardBox {
  x: number;
  y: number;
  above: boolean;
}

export function TimelineCard({
  span,
  run,
  labels,
  rtl,
  reduced,
  time,
  rootRef,
  spanElsRef,
}: TimelineCardProps) {
  const layerRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<CardBox | null>(null);
  const [bodyHeight, setBodyHeight] = useState(0);
  const [revision, setRevision] = useState(0);
  const spanId = span?.id ?? null;
  const visible = span !== null && time >= span.start - 0.0001;

  useLayoutEffect(() => {
    if (!visible || !span) {
      setBodyHeight(0);
      return;
    }
    const node = bodyRef.current;
    if (!node) return;
    const measure = () => {
      const next = node.offsetHeight;
      setBodyHeight((previous) => (Math.abs(previous - next) < 0.1 ? previous : next));
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [visible, span, spanId]);

  useLayoutEffect(() => {
    if (!visible || !span) {
      setBox(null);
      return;
    }
    const root = rootRef.current;
    const anchor = spanElsRef.current?.get(span.id);
    const layer = layerRef.current;
    if (!root || !anchor || !layer) return;
    const rootRect = root.getBoundingClientRect();
    const anchorRect = anchor.getBoundingClientRect();
    const width = layer.offsetWidth;
    if (width <= 0 || rootRect.width <= 0) return;
    const borderTop = parseFloat(getComputedStyle(root).borderTopWidth) || 0;
    const maxX = Math.max(EDGE, rootRect.width - width - EDGE);
    const rawX = rtl
      ? rootRect.right - anchorRect.right - ANCHOR_NUDGE
      : anchorRect.left - rootRect.left - ANCHOR_NUDGE;
    const x = clamp(rawX, EDGE, maxX);
    const paddingTop = rootRect.top + borderTop;
    const spanTop = anchorRect.top - paddingTop;
    const spanBottom = anchorRect.bottom - paddingTop;
    const aboveY = spanTop - ABOVE_OFFSET;
    const above = aboveY - (bodyHeight + CARD_BORDER) >= 0;
    const y = above ? aboveY : spanBottom + BELOW_OFFSET;
    const nextX = rtl ? -x : x;
    setBox((previous) => {
      if (
        previous &&
        Math.abs(previous.x - nextX) < 0.25 &&
        Math.abs(previous.y - y) < 0.25 &&
        previous.above === above
      ) {
        return previous;
      }
      return { x: nextX, y, above };
    });
  }, [visible, span, spanId, rtl, bodyHeight, revision, time, rootRef, spanElsRef]);

  useEffect(() => {
    if (!visible) return;
    const root = rootRef.current;
    if (!root) return;
    let frame = 0;
    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        setRevision((value) => value + 1);
      });
    };
    root.addEventListener("scroll", schedule, true);
    window.addEventListener("resize", schedule);
    const observer =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(schedule) : null;
    observer?.observe(root);
    if (layerRef.current) observer?.observe(layerRef.current);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      root.removeEventListener("scroll", schedule, true);
      window.removeEventListener("resize", schedule);
      observer?.disconnect();
    };
  }, [visible, rootRef]);

  const spring = pickTransition(reduced, motionTokens.spring.smooth, motionTokens.reduced.instant);
  const ready = box !== null && bodyHeight > 0;

  if (!visible || !span) return null;

  return (
    <motion.div
      ref={layerRef}
      className={styles.cardLayer}
      aria-hidden="true"
      initial={false}
      animate={{ opacity: ready ? 1 : 0, x: box?.x ?? 0, y: box?.y ?? 0 }}
      transition={{
        x: spring,
        y: spring,
        opacity: { duration: reduced ? 0 : motionTokens.duration.fast },
      }}
    >
      <motion.div
        initial={false}
        animate={{ y: box?.above ? "-100%" : "0%" }}
        transition={spring}
      >
        <motion.div
          className={styles.card}
          initial={false}
          animate={{ height: ready ? bodyHeight + CARD_BORDER : 0 }}
          transition={spring}
        >
          <AnimatePresence initial={false} mode="popLayout">
            <motion.div
              key={span.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduced ? 0 : motionTokens.duration.fast }}
            >
              <div ref={bodyRef}>
                <CardContent span={span} run={run} labels={labels} time={time} />
              </div>
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
