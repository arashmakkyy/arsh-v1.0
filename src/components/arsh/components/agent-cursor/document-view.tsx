"use client";

import { DocumentBlock } from "./document-block";
import type { PendingChanges } from "./helpers";
import type { DocBlock, StreamingState } from "./types";

export interface DocumentViewProps {
  blocks: DocBlock[];
  meta?: string;
  titleId: string;
  pending: PendingChanges;
  streaming: StreamingState | null;
  fadeId: string | null;
  growingId: string | null;
  reduced: boolean;
}

export function DocumentView({
  blocks,
  meta,
  titleId,
  pending,
  streaming,
  fadeId,
  growingId,
  reduced,
}: DocumentViewProps) {
  return (
    <>
      {blocks.map((block, index) => (
        <DocumentBlock
          key={block.id}
          block={block}
          previousType={blocks[index - 1]?.type}
          meta={meta}
          titleId={titleId}
          pending={pending}
          streaming={streaming && streaming.blockId === block.id ? streaming : null}
          fading={fadeId === block.id}
          growing={growingId === block.id}
          reduced={reduced}
        />
      ))}
    </>
  );
}
