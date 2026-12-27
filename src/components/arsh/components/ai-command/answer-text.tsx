"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { cn } from "./cn";
import type { AiCommandLabels, AiCommandSource } from "./types";

export interface AnswerTextProps {
  text: string;
  chunks: string[];
  streaming: boolean;
  sources: AiCommandSource[];
  activeSourceId: string | null;
  labels: AiCommandLabels;
  reduced: boolean;
  onHighlightSource: (id: string | null) => void;
  onSelectSource: (source: AiCommandSource) => void;
}

interface CitationProps {
  number: number;
  source: AiCommandSource;
  active: boolean;
  labels: AiCommandLabels;
  onHighlightSource: (id: string | null) => void;
  onSelectSource: (source: AiCommandSource) => void;
}

function Citation({ number, source, active, labels, onHighlightSource, onSelectSource }: CitationProps) {
  return (
    <button
      type="button"
      aria-label={labels.citationLabel(number, source.description ?? source.title)}
      onMouseEnter={() => onHighlightSource(source.id)}
      onMouseLeave={() => onHighlightSource(null)}
      onFocus={() => onHighlightSource(source.id)}
      onBlur={() => onHighlightSource(null)}
      onMouseDown={(event) => event.preventDefault()}
      onClick={() => onSelectSource(source)}
      className={cn(
        "inline-flex h-4 min-w-4 cursor-pointer items-center justify-center rounded-[5px] bg-surface-muted ps-1 pe-1 ms-[3px] me-px align-[1px] text-xs font-normal leading-none text-secondary tabular-nums outline-none transition-[background-color,color] duration-100 ease-standard hover:bg-accent/10 hover:text-foreground focus-visible:ring-2 focus-visible:ring-focus",
        active && "bg-accent/10 text-foreground",
      )}
    >
      {number}
    </button>
  );
}

function renderText(
  text: string,
  keyPrefix: string,
  sources: AiCommandSource[],
  activeSourceId: string | null,
  labels: AiCommandLabels,
  onHighlightSource: (id: string | null) => void,
  onSelectSource: (source: AiCommandSource) => void,
): ReactNode[] {
  const parts: ReactNode[] = [];
  const pattern = /\[(\d+)\]/g;
  let cursor = 0;
  let index = 0;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(text)) !== null) {
    const number = Number(match[1]);
    const source = sources[number - 1];
    if (!source) continue;
    const before = text.slice(cursor, match.index);
    const tokenMatch = before.match(/(\S+)$/);
    const token = tokenMatch?.[0] ?? "";
    const leading = tokenMatch?.index !== undefined ? before.slice(0, tokenMatch.index) : before;
    if (leading) parts.push(leading);
    const afterIndex = match.index + match[0].length;
    const punctuation = text.slice(afterIndex).match(/^[.,;:!?)]+/)?.[0] ?? "";
    const button = (
      <Citation
        key={`${keyPrefix}-cite-${index}`}
        number={number}
        source={source}
        active={activeSourceId === source.id}
        labels={labels}
        onHighlightSource={onHighlightSource}
        onSelectSource={onSelectSource}
      />
    );
    parts.push(
      <span key={`${keyPrefix}-nowrap-${index}`} className="whitespace-nowrap">
        {token}
        {button}
        {punctuation}
      </span>,
    );
    index += 1;
    cursor = afterIndex + punctuation.length;
    pattern.lastIndex = cursor;
  }
  if (cursor < text.length) parts.push(text.slice(cursor));
  return parts;
}

/** Streamed answer text with inline citation buttons and non-breaking citation groups. */
export function AnswerText({
  text,
  chunks,
  streaming,
  sources,
  activeSourceId,
  labels,
  reduced,
  onHighlightSource,
  onSelectSource,
}: AnswerTextProps) {
  const className = "ps-7 pe-2 pb-1 text-pretty text-[13px] leading-[1.6] tracking-[-0.01em] text-foreground [overflow-wrap:anywhere]";
  const animateChunks = streaming && !reduced && chunks.length > 0;
  const fade = pickTransition(reduced, {
    duration: 0.15,
    ease: [...motionTokens.ease.standard] as [number, number, number, number],
  });
  if (!animateChunks) {
    return (
      <p className={className}>
        {renderText(text, "full", sources, activeSourceId, labels, onHighlightSource, onSelectSource)}
      </p>
    );
  }
  return (
    <p className={className}>
      {chunks.map((chunk, chunkIndex) => (
        <motion.span key={chunkIndex} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={fade}>
          {renderText(chunk, `chunk-${chunkIndex}`, sources, activeSourceId, labels, onHighlightSource, onSelectSource)}
        </motion.span>
      ))}
    </p>
  );
}
