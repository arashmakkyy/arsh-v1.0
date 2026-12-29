import { Loader, Undo2 } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "./cn";
import { diffWords, hunksOf } from "./diff";
import { DiffView } from "./diff-view";
import { motionTokens, pickTransition } from "./motion";
import { BarButton, Bubble, CheckIcon, Footer, Header, Kbd } from "./parts";
import { Prompt } from "./prompt";
import { selectRange } from "./selection";
import type { AiInlineEditProps } from "./types";
import { useInlineEdit } from "./use-inline-edit";

export function AiInlineEdit(props: AiInlineEditProps) {
  const reduced = useReducedMotion();
  const {
    labels, author, actions, rootRef, doc, phase, setPhase, pos, ghost, saving,
    words, canUndo, canRedo, openPrompt, runEdit, undo, redo, onRootKeyDown,
    decide, editPara, onParaKeyDown, finishReview, abortRef, commit, setGhost,
  } = useInlineEdit(props);
  const reviewTokens =
    phase.kind === "review" ? diffWords(phase.sel.text, phase.replacement) : null;
  const reviewHunks = reviewTokens ? hunksOf(reviewTokens) : [];
  const streamingTokens =
    phase.kind === "streaming" ? diffWords(phase.sel.text, phase.revealed.trim()) : null;

  return (
    <div
      ref={rootRef}
      onKeyDown={onRootKeyDown}
      className={cn(
        "@container relative flex h-full min-h-0 w-full flex-col bg-background text-foreground",
        props.className,
      )}
    >
      <Header
        author={author}
        saving={saving}
        labels={labels}
        canUndo={canUndo}
        canRedo={canRedo}
        onUndo={undo}
        onRedo={redo}
      />
      <div className="min-h-0 flex-1 overflow-y-auto" role="region" aria-label={labels.editorLabel}>
        <div className="mx-auto w-full max-w-[556px] px-[18px] pt-8 pb-24 @min-[620px]:px-0">
          <h1
            contentEditable
            suppressContentEditableWarning
            onBlur={(event) => commit({ ...doc, title: event.currentTarget.innerText.trim() })}
            className="text-[20px] leading-[22px] font-medium tracking-[-0.4px] outline-none"
          >
            {doc.title}
          </h1>
          <div className="mt-4 space-y-[13px]">
            {doc.paragraphs.map((text, index) => {
              const inDiff =
                (phase.kind === "streaming" || phase.kind === "review") && phase.sel.para === index;
              return (
                <p
                  key={index}
                  data-para={index}
                        contentEditable={!inDiff}
                  suppressContentEditableWarning
                  onInput={(event) => {
                    setGhost((current) => (current?.para === index ? null : current));
                    const clone = event.currentTarget.cloneNode(true) as HTMLElement;
                    clone.querySelectorAll("[data-ghost]").forEach((g) => g.remove());
                    editPara(index, clone.innerText.replace(/\n+$/, ""));
                  }}
                  onKeyDown={(event) => onParaKeyDown(event, index)}
                  className="text-[13px] leading-[19.5px] tracking-[-0.065px] outline-none selection:bg-[color-mix(in_oklab,var(--accent)_24%,transparent)]"
                >
                  {inDiff && phase.kind === "streaming" && streamingTokens ? (
                    <DiffView
                      before={text.slice(0, phase.sel.start)}
                      after={text.slice(phase.sel.end)}
                      tokens={streamingTokens}
                      hunks={hunksOf(streamingTokens)}
                      decisions={new Map()}
                      labels={labels}
                      streaming
                    />
                  ) : inDiff && phase.kind === "review" && reviewTokens ? (
                    <DiffView
                      before={text.slice(0, phase.sel.start)}
                      after={text.slice(phase.sel.end)}
                      tokens={reviewTokens}
                      hunks={reviewHunks}
                      decisions={phase.decisions}
                      labels={labels}
                      onDecide={decide}
                    />
                  ) : (
                    <>
                      {text}
                      {ghost && ghost.para === index ? (
                        <span
                          data-ghost=""
                          contentEditable={false}
                          aria-hidden
                          className="text-muted"
                        >
                          {ghost.text}
                        </span>
                      ) : null}
                    </>
                  )}
                </p>
              );
            })}
          </div>
        </div>
      </div>
      <AnimatePresence>
        {phase.kind !== "idle" ? (
          <motion.div
            key="layer"
            role="dialog"
            aria-label={labels.dialogLabel}
            initial={reduced ? false : { opacity: 0, y: 4, scale: 0.98 }}
            animate={{ opacity: 1, x: pos.x, y: pos.y, scale: 1 }}
            exit={reduced ? undefined : { opacity: 0, y: pos.y + 4, scale: 0.98 }}
            transition={pickTransition(reduced, motionTokens.spring.smooth)}
            className="absolute top-0 start-0 z-20"
          >
            {phase.kind === "bubble" ? (
              <Bubble
                labels={labels}
                actions={actions}
                onAsk={() => openPrompt(phase.sel)}
                onAction={(action) => void runEdit(phase.sel, action.instruction, action)}
              />
            ) : phase.kind === "prompt" ? (
              <Prompt
                labels={labels}
                actions={actions}
                onRun={(instruction, action) => void runEdit(phase.sel, instruction, action)}
                onClose={() => {
                  setPhase({ kind: "idle" });
                  if (rootRef.current) selectRange(rootRef.current, phase.sel.para, phase.sel.start, phase.sel.end);
                }}
              />
            ) : (
              <div className="flex h-11 items-center gap-1 rounded-[14px] border border-border-subtle bg-surface p-[5px] ps-3 shadow-[var(--shadow-floating)]">
                {phase.kind === "streaming" ? (
                  <>
                    <span role="status" className="flex items-center gap-2 pe-1 text-[13px] text-foreground">
                      <Loader size={14} aria-hidden className="animate-spin text-secondary" />
                      {phase.label}
                    </span>
                    <BarButton onClick={() => abortRef.current?.abort()}>
                      <span aria-hidden className="me-1 size-[5px] shrink-0 rounded-full bg-secondary" />
                      {labels.stop} <Kbd>esc</Kbd>
                    </BarButton>
                  </>
                ) : phase.kind === "review" ? (
                  <>
                    <span role="status" className="pe-2 text-[13px] whitespace-nowrap text-secondary">
                      <bdi dir="ltr">
                        {reviewHunks.length - phase.decisions.size} of {reviewHunks.length}{" "}
                        {reviewHunks.length === 1 ? "change" : "changes"}
                      </bdi>
                    </span>
                    <BarButton onClick={() => setPhase({ kind: "idle" })}>{labels.rejectAll}</BarButton>
                    <BarButton
                      primary
                      onClick={() => {
                        const decisions = new Map(phase.decisions);
                        reviewHunks.forEach((hunk) => {
                          if (!decisions.has(hunk.id)) decisions.set(hunk.id, "accepted");
                        });
                        finishReview(phase.sel, phase.replacement, decisions);
                      }}
                    >
                      {labels.acceptAll}
                      <span className="inline-flex h-[18px] items-center rounded-[5px] border border-white/35 px-1 text-[11px] leading-none">
                        Ctrl ↵
                      </span>
                    </BarButton>
                  </>
                ) : phase.kind === "applied" ? (
                  <>
                    <span role="status" className="flex items-center gap-1.5 pe-1 text-[13px] whitespace-nowrap text-foreground">
                      <CheckIcon />
                      <bdi dir="ltr">
                        {labels.applied} {phase.applied} of {phase.total}
                      </bdi>
                    </span>
                    <BarButton onClick={undo}>
                      <Undo2 size={14} aria-hidden />
                      {labels.undoApplied}
                    </BarButton>
                  </>
                ) : phase.kind === "nochanges" ? (
                  <>
                    <span role="status" className="pe-2 text-[13px] whitespace-nowrap text-secondary">
                      {labels.noChanges}
                    </span>
                    <BarButton onClick={() => setPhase({ kind: "idle" })}>{labels.close}</BarButton>
                  </>
                ) : phase.kind === "error" ? (
                  <>
                    <span role="alert" className="pe-2 text-[13px] whitespace-nowrap text-secondary">
                      {labels.editFailed}
                    </span>
                    <BarButton onClick={() => void runEdit(phase.sel, phase.instruction, phase.action)}>
                      {labels.tryAgain}
                    </BarButton>
                  </>
                ) : null}
              </div>
            )}
          </motion.div>
        ) : null}
      </AnimatePresence>
      <Footer
        labels={labels}
        mode={phase.kind === "review" ? "review" : ghost ? "ghost" : "idle"}
        words={words}
      />
    </div>
  );
}

export default AiInlineEdit;
