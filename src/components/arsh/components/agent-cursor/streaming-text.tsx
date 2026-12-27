"use client";

import { Fragment } from "react";

export interface StreamingTextProps {
  /** Every chunk of the rewrite. Hidden chunks stay in the layout so the paragraph keeps its final height. */
  chunks: string[];
  /** How many leading chunks are visible. */
  shown: number;
}

/** Streamed rewrite chunks that fade in one by one, with a caret after the last visible chunk. */
export function StreamingText({ chunks, shown }: StreamingTextProps) {
  const caretIndex = Math.min(Math.max(shown, 0), chunks.length);
  return (
    <>
      {chunks.map((chunk, index) => (
        <Fragment key={index}>
          {index === caretIndex ? (
            <span className="arsh-agent-cursor-caret-slot">
              <span className="arsh-agent-cursor-caret" />
            </span>
          ) : null}
          <span
            className="arsh-agent-cursor-chunk"
            data-shown={index < caretIndex ? "true" : "false"}
            data-pending="true"
          >
            {chunk}
          </span>
        </Fragment>
      ))}
      {caretIndex === chunks.length ? (
        <span className="arsh-agent-cursor-caret-slot">
          <span className="arsh-agent-cursor-caret" />
        </span>
      ) : null}
    </>
  );
}
