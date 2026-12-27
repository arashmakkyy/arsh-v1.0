"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { motion } from "motion/react";
import type { MotionStyle, MotionValue } from "motion/react";
import { AgentMark } from "./agent-mark";
import { cn } from "./cn";

export interface CursorMarkerProps {
  name: string;
  color: string;
  /** Agent mark shown in the tag for the agent cursor. Falls back to the default mark. */
  mark?: ReactNode;
  avatar?: string;
  x: MotionValue<number>;
  y: MotionValue<number>;
  flipX: boolean;
  flipY: boolean;
  rtl: boolean;
  showTag: boolean;
  drift?: boolean;
  isAgent?: boolean;
}

function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] || name;
}

function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function CursorMarker({
  name,
  color,
  mark,
  avatar,
  x,
  y,
  flipX,
  flipY,
  rtl,
  showTag,
  drift = false,
  isAgent = false,
}: CursorMarkerProps) {
  const [failed, setFailed] = useState(false);
  const label = isAgent ? name : firstName(name);
  const showImage = Boolean(avatar) && !failed;

  return (
    <motion.div
      className="arsh-agent-cursor-marker pointer-events-none absolute start-0 top-0"
      style={{ x, y, "--arsh-cursor-color": color } as MotionStyle}
      aria-hidden="true"
      data-agent={isAgent ? "true" : "false"}
    >
      <div className={cn("relative", drift && "arsh-agent-cursor-drift")}>
        <svg
          viewBox="0 0 20 20"
          width="20"
          height="20"
          className={cn("arsh-agent-cursor-arrow absolute start-[-3px] top-[-3px] block size-5 origin-center overflow-visible", rtl && "-scale-x-100")}
          aria-hidden="true"
        >
          <path d="M4.4 2.9 16.6 9.1c.8.4.7 1.5-.2 1.7l-5 1.2a1.1 1.1 0 0 0-.8.6l-2.2 4.7c-.4.8-1.6.7-1.8-.2L2.8 4.2c-.2-.9.8-1.7 1.6-1.3Z" />
        </svg>
        <span
          className={cn(
            "arsh-agent-cursor-tag absolute start-3 inline-flex h-6 items-center gap-1.5 whitespace-nowrap rounded-[14px] border ps-[5px] pe-[9px] text-xs font-medium leading-none text-foreground shadow-raised transition-[opacity,transform] duration-[var(--duration-standard)] ease-standard motion-reduce:transition-none",
            flipY ? "bottom-[18px]" : "top-[18px]",
            showTag ? "opacity-100" : "opacity-0",
          )}
          data-flip={flipX ? "true" : "false"}
          data-flip-y={flipY ? "true" : "false"}
        >
          {isAgent ? (
            <span className="arsh-agent-cursor-tag-mark inline-flex text-[var(--arsh-cursor-color)] [&_svg]:size-3.5">
              {mark ?? <AgentMark />}
            </span>
          ) : showImage ? (
            <img
              src={avatar}
              alt=""
              width={16}
              height={16}
              draggable={false}
              className="arsh-agent-cursor-tag-avatar size-4 flex-none rounded-full object-cover"
              onError={() => setFailed(true)}
            />
          ) : (
            <span className="grid size-4 flex-none place-items-center rounded-full bg-[var(--arsh-cursor-color)] text-[9px] font-bold leading-none text-background">
              {initials(name)}
            </span>
          )}
          <span>{label}</span>
        </span>
      </div>
    </motion.div>
  );
}
