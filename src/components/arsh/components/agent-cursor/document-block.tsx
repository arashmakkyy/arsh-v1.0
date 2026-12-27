"use client";

import { memo } from "react";
import { motion } from "motion/react";
import { motionTokens } from "../../lib/motion-tokens";
import { MarkedText } from "./marks";
import { StreamingText } from "./streaming-text";
import { cn } from "./cn";
import type { PendingChanges } from "./helpers";
import type { DocBlock, StreamingState } from "./types";

const TAGS = { title: motion.h3, heading: motion.h4, paragraph: motion.p } as const;

const TYPE_CLASS = {
  title: "font-display text-[15px] font-medium leading-[16.5px] tracking-[-0.01em] text-foreground [text-wrap:balance]",
  heading: "text-[13px] font-medium leading-[14.3px] text-foreground",
  paragraph: "text-[13px] font-normal leading-[19px] text-foreground [text-wrap:pretty]",
} as const;

const TEXT_CLASS =
  "arsh-agent-cursor-text m-0 transition-opacity duration-[var(--duration-instant)] ease-out data-[fading=true]:opacity-0 motion-reduce:transition-none";

const SPRING = { type: "spring", visualDuration: 0.24, bounce: 0 } as const;

/** Top padding mirrors the spacing rhythm between neighbouring block types. */
function padClass(type: DocBlock["type"], previous: DocBlock["type"] | undefined): string {
  if (type === "title") return "pt-0";
  if (type === "heading") return "pt-6";
  if (previous === "title") return "pt-4";
  if (previous === "heading") return "pt-1";
  return "pt-3";
}

export interface DocumentBlockProps {
  block: DocBlock;
  previousType?: DocBlock["type"];
  meta?: string;
  titleId: string;
  pending: PendingChanges;
  streaming: StreamingState | null;
  fading: boolean;
  growing: boolean;
  reduced: boolean;
}

export const DocumentBlock = memo(function DocumentBlock({
  block,
  previousType,
  meta,
  titleId,
  pending,
  streaming,
  fading,
  growing,
  reduced,
}: DocumentBlockProps) {
  const Tag = TAGS[block.type];
  const highlights = pending.fixed.filter((item) => item.blockId === block.id).map((item) => item.text);
  const flagged = pending.flag?.blockId === block.id ? pending.flag.find : null;
  const tinted =
    pending.rewrittenIds.includes(block.id) || pending.insertedIds.includes(block.id) || highlights.length > 0;
  const animateGrowth = growing && !reduced;

  return (
    <div data-block-id={block.id} data-type={block.type} className="arsh-agent-cursor-block overflow-hidden">
      <motion.div
        layout={reduced ? false : "position"}
        transition={SPRING}
        initial={animateGrowth ? { height: 0 } : false}
        animate={animateGrowth ? { height: "auto", transition: { height: SPRING } } : undefined}
        className="arsh-agent-cursor-fit overflow-visible"
      >
        <div>
          <div className={padClass(block.type, previousType)}>
            <Tag
              id={block.type === "title" ? titleId : undefined}
              data-fading={fading ? "true" : "false"}
              className={cn(TYPE_CLASS[block.type], TEXT_CLASS)}
              initial={animateGrowth ? { opacity: 0 } : false}
              animate={
                animateGrowth
                  ? {
                      opacity: 1,
                      transition: {
                        duration: motionTokens.duration.fast,
                        delay: 0.1,
                        ease: [...motionTokens.ease.standard],
                      },
                    }
                  : undefined
              }
            >
              {streaming ? (
                <StreamingText chunks={streaming.chunks} shown={streaming.shown} />
              ) : (
                <MarkedText text={block.text} tinted={tinted} flag={flagged} highlights={highlights} />
              )}
            </Tag>
          </div>
          {block.type === "title" && meta ? (
            <div className="arsh-agent-cursor-meta pt-1 text-xs leading-5 text-muted">{meta}</div>
          ) : null}
        </div>
      </motion.div>
    </div>
  );
});
