import type { RefObject } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { MotionValue } from "motion/react";
import { MorphFace } from "./MorphSurface";
import type { FaceCustom } from "./MorphSurface";
import { MorphFab } from "./MorphFab";
import { MorphMenu } from "./MorphMenu";
import { MorphComposer } from "./MorphComposer";
import type {
  ActionMorphAction,
  ActionMorphCorner,
  ActionMorphDraft,
  ActionMorphLabels,
  ActionMorphView,
} from "./types";
import type { LogicalDirection } from "./direction";

export interface MorphStageProps {
  view: ActionMorphView;
  corner: ActionMorphCorner;
  width: MotionValue<number>;
  height: MotionValue<number>;
  radius: MotionValue<number>;
  faceCustom: FaceCustom;
  reduced: boolean;
  direction: LogicalDirection;
  done: boolean;
  doneLabel?: string;
  label: string;
  actions: ActionMorphAction[];
  menuIndex: number;
  menuTitleId: string;
  composerTitleId: string;
  activeAction: ActionMorphAction | null;
  activeDraft?: ActionMorphDraft;
  labels: ActionMorphLabels;
  pending: boolean;
  announcement: string;
  fabRef: RefObject<HTMLButtonElement | null>;
  onFaceSize: (faceKey: string, width: number, height: number) => void;
  onOpenMenu: () => void;
  onClose: () => void;
  onSelectAction: (action: ActionMorphAction, index: number) => void;
  onDraftChange: (patch: Partial<ActionMorphDraft>) => void;
  onBack: () => void;
  onSubmit: (draft: ActionMorphDraft) => Promise<void>;
}

/** The animated surface and its mounted faces: only the current face and the one leaving stay mounted. */
export function MorphStage({
  view,
  corner,
  width,
  height,
  radius,
  faceCustom,
  reduced,
  direction,
  done,
  doneLabel,
  label,
  actions,
  menuIndex,
  menuTitleId,
  composerTitleId,
  activeAction,
  activeDraft,
  labels,
  pending,
  announcement,
  fabRef,
  onFaceSize,
  onOpenMenu,
  onClose,
  onSelectAction,
  onDraftChange,
  onBack,
  onSubmit,
}: MorphStageProps) {
  const shapeTone =
    view === "fab"
      ? done
        ? "bg-success text-background shadow-raised"
        : "bg-accent text-accent-foreground shadow-raised [@media(hover:hover)_and_(pointer:fine)]:hover:bg-accent-strong"
      : "bg-surface-raised text-foreground shadow-floating";
  const ringTone =
    view === "fab" ? "border-transparent" : "border-border contrast-more:border-border-strong";
  const originX = (corner === "end") === (direction === "ltr") ? "100%" : "0%";

  return (
    <>
      <motion.div
        style={{
          width,
          height,
          borderRadius: radius,
          transformOrigin: `${originX} 100%`,
        }}
        className={[
          "absolute bottom-0 overflow-clip transition-[background-color,color,box-shadow] duration-[var(--duration-standard)] ease-standard motion-reduce:transition-none",
          corner === "end" ? "end-0" : "start-0",
          shapeTone,
        ].join(" ")}
      >
        <AnimatePresence initial={false} custom={faceCustom}>
          {view === "fab" ? (
            <MorphFace
              key="fab"
              faceKey="fab"
              current
              anchor={corner}
              direction={direction}
              custom={faceCustom}
              onSize={onFaceSize}
              className="size-14"
            >
              <MorphFab
                label={label}
                successLabel={doneLabel}
                done={done}
                expanded={false}
                reduced={reduced}
                onOpen={onOpenMenu}
                buttonRef={fabRef}
              />
            </MorphFace>
          ) : view === "menu" ? (
            <MorphFace
              key="menu"
              faceKey="menu"
              current
              anchor={corner}
              direction={direction}
              custom={faceCustom}
              onSize={onFaceSize}
              className="grid w-[min(16rem,var(--action-morph-max-width,calc(100vw_-_2rem)))] gap-0.5 p-1.5"
            >
              <MorphMenu
                titleId={menuTitleId}
                label={label}
                actions={actions}
                initialIndex={menuIndex}
                reduced={reduced}
                closeLabel={labels.close}
                onClose={onClose}
                onSelect={onSelectAction}
              />
            </MorphFace>
          ) : activeAction && activeDraft ? (
            <MorphFace
              key="composer"
              faceKey="composer"
              current
              anchor={corner}
              direction={direction}
              custom={faceCustom}
              onSize={onFaceSize}
              className="w-[min(20rem,var(--action-morph-max-width,calc(100vw_-_2rem)))] p-1.5"
            >
              <MorphComposer
                action={activeAction}
                draft={activeDraft}
                labels={labels}
                reduced={reduced}
                direction={direction}
                pending={pending}
                titleId={composerTitleId}
                onDraftChange={onDraftChange}
                onBack={onBack}
                onClose={onClose}
                onSubmit={onSubmit}
              />
            </MorphFace>
          ) : null}
        </AnimatePresence>

        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 rounded-[inherit] border transition-colors duration-[var(--duration-standard)] ease-standard motion-reduce:transition-none ${ringTone}`}
        />
      </motion.div>

      <span role="status" aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </>
  );
}
