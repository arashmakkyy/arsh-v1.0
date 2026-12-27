"use client";

import type { ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "./cn";
import { styles } from "./agent-status.classes";
import { motionTokens } from "./motion";
import type { AgentStatusState } from "./types";

type Bezier = [number, number, number, number];
const STANDARD_EASE = [...motionTokens.ease.standard] as Bezier;
const ENTER_EASE = [...motionTokens.ease.enter] as Bezier;

export interface AgentStatusOrbProps {
  status: AgentStatusState;
  mark?: ReactNode;
  reduced: boolean;
}

export function AgentStatusOrb({ status, mark, reduced }: AgentStatusOrbProps) {
  const closed = status === "done" || status === "failed";
  const glyph = status === "done" ? "check" : status === "failed" ? "cross" : status === "stopped" ? "stop" : "mark";
  const glyphMotion = reduced
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1, scale: 1 },
        exit: { opacity: 0, transition: { duration: 0 } },
        transition: { duration: motionTokens.duration.instant },
      }
    : {
        initial: { opacity: 0, scale: 0.7 },
        animate: { opacity: 1, scale: 1 },
        exit: {
          opacity: 0,
          scale: 0.7,
          transition: {
            duration: motionTokens.duration.instant,
            ease: STANDARD_EASE,
          },
        },
        transition: motionTokens.spring.snappy,
      };
  const draw = {
    duration: reduced ? 0 : motionTokens.duration.standard,
    delay: reduced ? 0 : 0.12,
    ease: ENTER_EASE,
  };

  return (
    <span
      className={cn(styles.orbSpace, "arsh-agent-status-orb")}
      data-state={status}
      aria-hidden="true"
    >
      <svg
        className="arsh-agent-status-ring"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        focusable="false"
      >
        <circle className="arsh-agent-status-track" cx="12" cy="12" r="10.75" />
        <g className="arsh-agent-status-spinner">
          <circle
            className="arsh-agent-status-arc"
            cx="12"
            cy="12"
            r="10.75"
            pathLength={100}
            strokeDasharray="24 76"
          />
        </g>
        <motion.circle
          className="arsh-agent-status-closed"
          cx="12"
          cy="12"
          r="10.75"
          initial={false}
          animate={{ pathLength: closed ? 1 : 0, opacity: closed ? 1 : 0 }}
          transition={
            reduced
              ? { duration: 0 }
              : {
                  pathLength: {
                    duration: motionTokens.duration.considered,
                    ease: ENTER_EASE,
                  },
                  opacity: { duration: motionTokens.duration.instant },
                }
          }
        />
      </svg>

      <AnimatePresence initial={false}>
        <motion.span
          key={glyph}
          className="arsh-agent-status-glyph"
          data-glyph={glyph}
          {...glyphMotion}
        >
          {glyph === "mark" ? (
            mark
          ) : glyph === "stop" ? (
            <span className="arsh-agent-status-stop-glyph" />
          ) : (
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
              <motion.path
                d={
                  glyph === "check"
                    ? "M5.5 12.5l4.25 4.25L18.5 7.75"
                    : "M7.5 7.5l9 9M16.5 7.5l-9 9"
                }
                initial={reduced ? false : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={draw}
              />
            </svg>
          )}
        </motion.span>
      </AnimatePresence>

      <AnimatePresence>
        {status === "needs-input" ? (
          <motion.span
            key="dot"
            className="arsh-agent-status-dot"
            initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{
              opacity: 0,
              scale: reduced ? 1 : 0,
              transition: { duration: motionTokens.duration.instant },
            }}
            transition={
              reduced ? { duration: motionTokens.duration.instant } : motionTokens.spring.snappy
            }
          />
        ) : null}
      </AnimatePresence>
    </span>
  );
}
