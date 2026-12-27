"use client";

import { Fragment } from "react";

type MarkKind = "plain" | "flag" | "mark";

interface Segment {
  text: string;
  kind: MarkKind;
}

function splitMarks(text: string, flag: string | null, highlights: string[]): Segment[] {
  const patterns: Array<{ value: string; kind: "flag" | "mark" }> = [];
  if (flag) patterns.push({ value: flag, kind: "flag" });
  for (const item of highlights) {
    if (item && item !== flag) patterns.push({ value: item, kind: "mark" });
  }
  if (patterns.length === 0 || !text) return [{ text, kind: "plain" }];
  const segments: Segment[] = [];
  let cursor = 0;
  while (cursor < text.length) {
    let bestIndex = -1;
    let best: { value: string; kind: "flag" | "mark" } | null = null;
    for (const pattern of patterns) {
      const index = text.indexOf(pattern.value, cursor);
      if (index === -1) continue;
      if (bestIndex === -1 || index < bestIndex) {
        bestIndex = index;
        best = pattern;
      }
    }
    if (!best || bestIndex === -1) break;
    if (bestIndex > cursor) segments.push({ text: text.slice(cursor, bestIndex), kind: "plain" });
    segments.push({ text: best.value, kind: best.kind });
    cursor = bestIndex + best.value.length;
  }
  if (cursor < text.length) segments.push({ text: text.slice(cursor), kind: "plain" });
  return segments;
}

export interface MarkedTextProps {
  text: string;
  /** Paints the whole text as a pending change. */
  tinted?: boolean;
  /** Word underlined with a wavy danger stroke before it is replaced. */
  flag?: string | null;
  /** Replacement words that stay tinted after the fix lands. */
  highlights?: string[];
}

/** Renders block text with a wavy typo mark and tinted fixed words. */
export function MarkedText({ text, tinted = false, flag = null, highlights = [] }: MarkedTextProps) {
  const segments = splitMarks(text, flag, highlights);
  const first = segments[0];
  if (segments.length === 1 && first?.kind === "plain") {
    return (
      <span className="arsh-agent-cursor-tint" data-pending={tinted ? "true" : "false"}>
        {text}
      </span>
    );
  }
  return (
    <>
      {segments.map((segment, index) => {
        if (segment.kind === "flag") {
          return (
            <span key={index} className="arsh-agent-cursor-swap">
              <span className="arsh-agent-cursor-typo" data-pending="false">
                {segment.text}
              </span>
            </span>
          );
        }
        if (segment.kind === "mark") {
          return (
            <span key={index} className="arsh-agent-cursor-swap">
              <span className="arsh-agent-cursor-tint" data-pending="true">
                {segment.text}
              </span>
            </span>
          );
        }
        return <Fragment key={index}>{segment.text}</Fragment>;
      })}
    </>
  );
}
