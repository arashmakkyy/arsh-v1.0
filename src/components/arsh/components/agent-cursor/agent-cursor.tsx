"use client";

import { useCallback, useId, useRef, useSyncExternalStore } from "react";
import type { CSSProperties } from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "./cn";
import { CursorLayer } from "./cursor-layer";
import { DEFAULT_AGENT, DEFAULT_COLLABORATOR, DEFAULT_EDITS } from "./defaults";
import { DocumentView } from "./document-view";
import { blockLines, findBlockElement } from "./geometry";
import { AgentCursorHeader } from "./header";
import { normalizeSpeed } from "./helpers";
import { ReviewBar } from "./review-bar";
import { useAgentCursorEngine } from "./use-agent-cursor-engine";
import { useRootEnvironment } from "./use-root-environment";
import type { AgentCursorProps, AgentEdit } from "./types";

const NO_EDITS: AgentEdit[] = [];
const noopSubscribe = () => () => {};

/** Defers reduced-motion reads until after hydration so server and client markup match. */
function useHydrated(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

export function AgentCursor({
  blocks,
  meta,
  edits,
  run,
  agent,
  collaborator,
  autoPlay = true,
  loop,
  speed,
  onAccept,
  onUndo,
  onPhaseChange,
  simulated,
  className,
}: AgentCursorProps) {
  const titleId = useId();
  const rootRef = useRef<HTMLElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const docRef = useRef<HTMLDivElement>(null);
  const headerMarkRef = useRef<HTMLElement>(null);
  const env = useRootEnvironment(rootRef);
  const prefersReduced = useReducedMotion() ?? false;
  const hydrated = useHydrated();
  const reduced = hydrated && prefersReduced;

  const isSample = blocks === undefined && edits === undefined && run === undefined;
  const resolvedLoop = loop ?? isSample;
  const resolvedSimulated = simulated ?? isSample;
  const resolvedEdits = edits ?? (isSample ? DEFAULT_EDITS : NO_EDITS);
  const resolvedSpeed = normalizeSpeed(speed ?? 1);

  const agentName = agent?.name ?? DEFAULT_AGENT.name;
  const agentColor = agent?.color ?? DEFAULT_AGENT.color;
  const collab = collaborator === null
    ? null
    : {
        name: collaborator?.name ?? DEFAULT_COLLABORATOR.name,
        color: collaborator?.color ?? DEFAULT_COLLABORATOR.color,
        avatar: collaborator?.avatar,
      };

  const measureLines = useCallback((blockId: string) => {
    const element = findBlockElement(docRef.current, blockId);
    return Math.max(1, blockLines(element, layerRef.current).length);
  }, []);

  const engine = useAgentCursorEngine({
    blocks,
    edits: resolvedEdits,
    run,
    autoPlay,
    loop: resolvedLoop,
    speed: resolvedSpeed,
    reduced,
    simulated: resolvedSimulated,
    agentName,
    inView: env.inView,
    engaged: env.engaged,
    measureLines,
    onAccept,
    onUndo,
    onPhaseChange,
  });

  const currentEdit = engine.editIndex >= 0 ? (engine.edits[engine.editIndex] ?? null) : null;
  const blockType = currentEdit?.type === "insert" ? currentEdit.block.type : undefined;
  const fadeId =
    engine.phase === "editing" && engine.editStep === "fade" && currentEdit?.type === "rewrite"
      ? currentEdit.blockId
      : null;
  const growingId =
    engine.phase === "editing" && engine.editStep === "grow" && currentEdit?.type === "insert"
      ? currentEdit.block.id
      : null;
  const busy = engine.phase === "thinking" || engine.phase === "editing";
  const inReview = engine.phase === "review";

  return (
    <section
      ref={rootRef}
      aria-labelledby={titleId}
      data-phase={engine.phase}
      data-inview={env.inView ? "true" : "false"}
      onPointerEnter={env.onPointerEnter}
      onPointerLeave={env.onPointerLeave}
      style={{ "--arsh-agent-color": agentColor } as CSSProperties}
      className={cn(
        "arsh-agent-cursor relative flex w-full max-w-[680px] min-w-0 flex-col overflow-hidden rounded-surface border border-border bg-surface font-sans text-sm leading-body tracking-body text-foreground shadow-raised [container-type:inline-size]",
        className,
      )}
    >
      <div ref={layerRef} className="relative flex min-w-0 flex-col">
        <AgentCursorHeader
          titleId={titleId}
          phase={engine.phase}
          meta={meta}
          agentName={agentName}
          agentMark={agent?.mark}
          agentColor={agentColor}
          editCount={engine.edits.length}
          edit={currentEdit}
          blockType={blockType}
          autoPlay={autoPlay}
          reduced={reduced}
          headerMarkRef={headerMarkRef}
          onStop={engine.stop}
          onStart={engine.start}
        />

        <div
          className={cn(
            "relative flex min-w-0 flex-col px-6 py-5 transition-[padding] duration-200 ease-standard motion-reduce:transition-none [@container(max-width:480px)]:px-4 [@container(max-width:480px)]:py-4",
            inReview && "pb-16 [@container(max-width:480px)]:pb-16",
          )}
        >
          <div ref={docRef} className="min-w-0">
            <DocumentView
              blocks={engine.doc}
              agentColor={agentColor}
              pending={engine.pending}
              streaming={engine.streaming}
              fadeId={fadeId}
              growingId={growingId}
              reduced={reduced}
              busy={busy}
            />
          </div>
        </div>

        <ReviewBar
          visible={inReview}
          count={engine.edits.length}
          agentName={agentName}
          reduced={reduced}
          onUndo={engine.undo}
          onAccept={engine.accept}
        />

        <div className="pointer-events-none absolute inset-0 z-20" aria-hidden="true">
          <CursorLayer
            layerRef={layerRef}
            docRef={docRef}
            headerMarkRef={headerMarkRef}
            phase={engine.phase}
            editIndex={engine.editIndex}
            editStep={engine.editStep}
            edits={engine.edits}
            blocks={engine.doc}
            streaming={engine.streaming}
            flag={engine.pending.flag}
            agentName={agentName}
            agentColor={agentColor}
            collaborator={collab}
            rtl={env.rtl}
            reduced={reduced}
            speed={resolvedSpeed}
            resizeTick={env.resizeTick}
          />
        </div>
      </div>

      <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        <span key={engine.live.seq}>{engine.live.text}</span>
      </p>
    </section>
  );
}

export default AgentCursor;
