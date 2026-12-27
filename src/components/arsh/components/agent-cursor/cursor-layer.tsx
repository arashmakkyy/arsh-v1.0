"use client";

import { useLayoutEffect, useMemo, useState } from "react";
import type { RefObject } from "react";
import { avatarAnchor, blockAnchor, blockLines, findBlockElement, wordAnchor } from "./geometry";
import type { CursorAnchor, LineRect } from "./geometry";
import { CursorMarker } from "./cursor-marker";
import { SelectionOverlay } from "./selection-overlay";
import type { SelectionSpec } from "./selection-overlay";
import { useCursorMotion } from "./use-cursor-motion";
import type { CursorTravelMode } from "./use-cursor-motion";
import type { AgentCursorPhase, AgentEdit, DocBlock, EditStep, StreamingState } from "./types";
import type { PendingChanges } from "./helpers";

export interface CursorLayerProps {
  layerRef: RefObject<HTMLDivElement | null>;
  docRef: RefObject<HTMLDivElement | null>;
  headerMarkRef: RefObject<HTMLElement | null>;
  phase: AgentCursorPhase;
  editIndex: number;
  editStep: EditStep;
  edits: AgentEdit[];
  blocks: DocBlock[];
  streaming: StreamingState | null;
  flag: PendingChanges["flag"];
  agentName: string;
  agentColor: string;
  collaborator: { name: string; color: string; avatar?: string } | null;
  rtl: boolean;
  reduced: boolean;
  speed: number;
  resizeTick: number;
}

interface Geometry {
  agent: CursorAnchor | null;
  collab: CursorAnchor | null;
  selection: SelectionSpec | null;
}

function anchorEqual(a: CursorAnchor | null, b: CursorAnchor | null): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  return (
    Math.abs(a.x - b.x) < 0.5 &&
    Math.abs(a.y - b.y) < 0.5 &&
    a.flipX === b.flipX &&
    a.flipY === b.flipY
  );
}

function sameGeometry(a: Geometry, b: Geometry): boolean {
  if (!anchorEqual(a.agent, b.agent) || !anchorEqual(a.collab, b.collab)) return false;
  const left = a.selection;
  const right = b.selection;
  if (left === right) return true;
  if (!left || !right) return false;
  if (left.key !== right.key || left.lines.length !== right.lines.length) return false;
  return left.lines.every((line, index) => {
    const other = right.lines[index];
    return (
      other !== undefined &&
      Math.abs(line.x0 - other.x0) < 0.5 &&
      Math.abs(line.x1 - other.x1) < 0.5 &&
      Math.abs(line.y - other.y) < 0.5 &&
      Math.abs(line.height - other.height) < 0.5
    );
  });
}

export function CursorLayer({
  layerRef,
  docRef,
  headerMarkRef,
  phase,
  editIndex,
  editStep,
  edits,
  blocks,
  streaming,
  flag,
  agentName,
  agentColor,
  collaborator,
  rtl,
  reduced,
  speed,
  resizeTick,
}: CursorLayerProps) {
  const hasCollaborator = collaborator !== null;
  const [geometry, setGeometry] = useState<Geometry>({ agent: null, collab: null, selection: null });

  useLayoutEffect(() => {
    const layer = layerRef.current;
    const doc = docRef.current;
    if (!layer || !doc) return;
    const blockOf = (id: string | undefined) => (id ? findBlockElement(doc, id) : null);
    const active = phase === "thinking" || phase === "editing" || phase === "review";
    const current = editIndex >= 0 ? edits[editIndex] : undefined;
    let agent: CursorAnchor | null = null;
    let selection: SelectionSpec | null = null;
    let agentBlockId: string | null = null;

    if (!active) {
      agent = avatarAnchor(headerMarkRef.current, layer);
    } else if (phase === "thinking") {
      const first = edits[0];
      const firstId = first ? (first.type === "insert" ? first.afterId : first.blockId) : blocks[0]?.id;
      agent = blockAnchor(blockOf(firstId), layer, "start");
      agentBlockId = firstId ?? null;
    } else if (phase === "review") {
      const last = edits[edits.length - 1];
      const lastId = last ? (last.type === "insert" ? last.block.id : last.blockId) : blocks[blocks.length - 1]?.id;
      agent = blockAnchor(blockOf(lastId), layer, "end");
      agentBlockId = lastId ?? null;
    } else if (current) {
      if (current.type === "rewrite") {
        agentBlockId = current.blockId;
        const el = blockOf(current.blockId);
        if (editStep === "select" || editStep === "fade") {
          agent = blockAnchor(el, layer, "start");
          const lines: LineRect[] = blockLines(el, layer);
          if (lines.length > 0) selection = { key: `${editIndex}-${current.blockId}`, lines };
        } else {
          agent = blockAnchor(el, layer, "end");
        }
      } else if (current.type === "insert") {
        const targetId = editStep === "grow" ? current.block.id : current.afterId;
        agentBlockId = targetId;
        agent =
          blockAnchor(blockOf(targetId), layer, editStep === "grow" ? "end" : "start") ??
          blockAnchor(blockOf(current.afterId), layer, "end");
      } else {
        agentBlockId = current.blockId;
        const el = blockOf(current.blockId);
        agent = editStep === "flag" ? wordAnchor(el, layer) : blockAnchor(el, layer, "end");
      }
    }

    let collab: CursorAnchor | null = null;
    if (hasCollaborator) {
      const ids = blocks.map((block) => block.id);
      const agentIndex = agentBlockId ? ids.indexOf(agentBlockId) : -1;
      if (agentIndex >= 0) {
        // Prefer the block after the agent's; skip candidates whose cursor would sit on top of the agent's.
        for (const offset of [1, -1, 2, -2]) {
          const id = ids[agentIndex + offset];
          if (!id) continue;
          const candidate = blockAnchor(blockOf(id), layer, "firstEnd");
          if (!candidate) continue;
          const crowded =
            agent !== null && Math.abs(candidate.y - agent.y) < 34 && Math.abs(candidate.x - agent.x) < 120;
          if (crowded) continue;
          collab = candidate;
          break;
        }
      }
      if (!collab) {
        const fallback = blocks.find((block) => block.type === "paragraph")?.id ?? ids[0];
        collab = blockAnchor(blockOf(fallback), layer, "firstEnd");
      }
    }

    const next: Geometry = { agent, collab, selection };
    setGeometry((previous) => (sameGeometry(previous, next) ? previous : next));
  }, [phase, editIndex, editStep, edits, blocks, streaming, flag, hasCollaborator, rtl, resizeTick, layerRef, docRef, headerMarkRef]);

  const agentTarget = useMemo(
    () => (geometry.agent ? { x: rtl ? -geometry.agent.x : geometry.agent.x, y: geometry.agent.y } : null),
    [geometry.agent, rtl],
  );
  const collabTarget = useMemo(
    () => (geometry.collab ? { x: rtl ? -geometry.collab.x : geometry.collab.x, y: geometry.collab.y } : null),
    [geometry.collab, rtl],
  );
  const agentMode: CursorTravelMode = phase === "editing" && editStep === "stream" ? "track" : "travel";
  const agentMotion = useCursorMotion(agentTarget, {
    reduced,
    speed,
    mode: agentMode,
    visible: geometry.agent !== null,
  });
  const collabMotion = useCursorMotion(collabTarget, {
    reduced,
    speed,
    mode: "travel",
    visible: Boolean(collaborator) && geometry.collab !== null,
  });

  const agentShowTag = phase === "thinking" || phase === "editing" || phase === "review";
  const collabDrift = phase !== "thinking" && phase !== "editing";

  return (
    <>
      <SelectionOverlay selection={geometry.selection} color={agentColor} rtl={rtl} reduced={reduced} speed={speed} />
      {geometry.agent ? (
        <CursorMarker
          name={agentName}
          color={agentColor}
          x={agentMotion.x}
          y={agentMotion.y}
          flipX={geometry.agent.flipX}
          flipY={geometry.agent.flipY}
          rtl={rtl}
          showTag={agentShowTag}
          isAgent
        />
      ) : null}
      {collaborator && geometry.collab ? (
        <CursorMarker
          name={collaborator.name}
          color={collaborator.color}
          avatar={collaborator.avatar}
          x={collabMotion.x}
          y={collabMotion.y}
          flipX={geometry.collab.flipX}
          flipY={geometry.collab.flipY}
          rtl={rtl}
          showTag
          drift={collabDrift}
        />
      ) : null}
    </>
  );
}
