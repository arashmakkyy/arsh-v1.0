import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { useReducedMotion } from "motion/react";
import { useMorphShape } from "./MorphSurface";
import type { FaceCustom, FaceMode } from "./MorphSurface";
import { MorphStage } from "./MorphStage";
import { DEFAULT_LABELS } from "./labels";
import { useLogicalDirection } from "./direction";
import type {
  ActionMorphAction,
  ActionMorphDraft,
  ActionMorphProps,
  ActionMorphView,
} from "./types";

interface NavState {
  mode: FaceMode;
  dir: 1 | -1;
}

const POSITION_CLASS = /(?:^|\s)(?:fixed|absolute|sticky|relative)(?:\s|$)/;

/**
 * Floating action button that morphs into a quick-action menu and an inline composer,
 * then folds back into the button with a success check.
 */
export function ActionMorph({
  actions,
  label = "Create",
  onSubmit,
  corner = "end",
  resetAfter = 1600,
  className,
  labels,
}: ActionMorphProps) {
  const reduced = useReducedMotion() ?? false;
  const rootRef = useRef<HTMLDivElement>(null);
  const fabRef = useRef<HTMLButtonElement>(null);
  const resetTimer = useRef<number | null>(null);
  const direction = useLogicalDirection(rootRef);
  const baseId = useId();
  const menuTitleId = `${baseId}-menu-title`;
  const composerTitleId = `${baseId}-composer-title`;
  const mergedLabels = useMemo(() => ({ ...DEFAULT_LABELS, ...labels }), [labels]);

  const [view, setView] = useState<ActionMorphView>("fab");
  const [nav, setNav] = useState<NavState>({ mode: "fold", dir: 1 });
  const [activeId, setActiveId] = useState<string | null>(null);
  const [menuIndex, setMenuIndex] = useState(0);
  const [drafts, setDrafts] = useState<Record<string, ActionMorphDraft>>({});
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);
  const [doneLabel, setDoneLabel] = useState<string | undefined>(undefined);
  const [announcement, setAnnouncement] = useState("");

  const { width, height, radius, onFaceSize } = useMorphShape(reduced, 56);
  const activeAction = activeId ? actions.find((action) => action.id === activeId) ?? null : null;
  const shownView: ActionMorphView = view === "composer" && !activeAction ? "fab" : view;
  const logicalDir: 1 | -1 = direction === "rtl" ? (nav.dir === 1 ? -1 : 1) : nav.dir;
  const faceCustom: FaceCustom = { ...nav, dir: logicalDir, reduced };
  const positioned = POSITION_CLASS.test(className ?? "");

  const activeDraft: ActionMorphDraft | undefined = activeAction
    ? drafts[activeAction.id] ?? {
        text: "",
        choice: activeAction.composer.choices?.options[0],
      }
    : undefined;

  const clearResetTimer = useCallback(() => {
    if (resetTimer.current !== null) {
      window.clearTimeout(resetTimer.current);
      resetTimer.current = null;
    }
  }, []);

  useEffect(() => clearResetTimer, [clearResetTimer]);

  const previousView = useRef(shownView);
  useEffect(() => {
    if (shownView === "fab" && previousView.current !== "fab") fabRef.current?.focus();
    previousView.current = shownView;
  }, [shownView]);

  const openMenu = () => {
    clearResetTimer();
    setDone(false);
    setAnnouncement("");
    setMenuIndex(0);
    setActiveId(null);
    setNav({ mode: "deeper", dir: 1 });
    setView("menu");
  };

  const closeMenu = () => {
    if (pending) return;
    setActiveId(null);
    setNav({ mode: "back", dir: -1 });
    setView("fab");
  };

  const openComposer = (action: ActionMorphAction, index: number) => {
    setMenuIndex(index);
    setActiveId(action.id);
    setNav({ mode: "deeper", dir: 1 });
    setView("composer");
  };

  const backToMenu = () => {
    if (pending) return;
    setActiveId(null);
    setNav({ mode: "back", dir: -1 });
    setView("menu");
  };

  const updateDraft = (action: ActionMorphAction, patch: Partial<ActionMorphDraft>) => {
    setDrafts((previous) => {
      const current = previous[action.id] ?? {
        text: "",
        choice: action.composer.choices?.options[0],
      };
      return { ...previous, [action.id]: { ...current, ...patch } };
    });
  };

  const handleSubmit = async (action: ActionMorphAction, draft: ActionMorphDraft) => {
    setPending(true);
    try {
      await onSubmit?.({ action, text: draft.text.trim(), choice: draft.choice });
      const success = action.composer.successLabel;
      setDrafts((previous) => {
        const next = { ...previous };
        delete next[action.id];
        return next;
      });
      setPending(false);
      setDone(true);
      setDoneLabel(success);
      setAnnouncement(success);
      setActiveId(null);
      setNav({ mode: "fold", dir: 1 });
      setView("fab");
      clearResetTimer();
      resetTimer.current = window.setTimeout(() => {
        setDone(false);
        resetTimer.current = null;
      }, Math.max(0, resetAfter));
    } catch (error) {
      setPending(false);
      throw error;
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      if (shownView === "composer") {
        if (pending) return;
        event.preventDefault();
        event.stopPropagation();
        backToMenu();
      } else if (shownView === "menu") {
        event.preventDefault();
        event.stopPropagation();
        closeMenu();
      }
      return;
    }
    if (shownView !== "menu") return;
    if (event.metaKey || event.ctrlKey || event.altKey || event.key.length !== 1) return;
    const key = event.key.toLowerCase();
    const index = actions.findIndex((action) => action.shortcut?.toLowerCase() === key);
    const match = index >= 0 ? actions[index] : undefined;
    if (!match) return;
    event.preventDefault();
    openComposer(match, index);
  };

  return (
    <div
      ref={rootRef}
      data-view={shownView}
      data-corner={corner}
      data-done={done ? "true" : undefined}
      onKeyDown={handleKeyDown}
      className={[
        "z-20 size-14 font-sans text-sm leading-body tracking-body text-foreground",
        positioned ? "" : "relative",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <MorphStage
        view={shownView}
        corner={corner}
        width={width}
        height={height}
        radius={radius}
        faceCustom={faceCustom}
        reduced={reduced}
        direction={direction}
        done={done}
        doneLabel={doneLabel}
        label={label}
        actions={actions}
        menuIndex={menuIndex}
        menuTitleId={menuTitleId}
        composerTitleId={composerTitleId}
        activeAction={activeAction}
        activeDraft={activeDraft}
        labels={mergedLabels}
        pending={pending}
        announcement={announcement}
        fabRef={fabRef}
        onFaceSize={onFaceSize}
        onOpenMenu={openMenu}
        onClose={closeMenu}
        onSelectAction={(action, index) => openComposer(action, index)}
        onDraftChange={(patch) => {
          if (activeAction) updateDraft(activeAction, patch);
        }}
        onBack={backToMenu}
        onSubmit={(draft) => (activeAction ? handleSubmit(activeAction, draft) : Promise.resolve())}
      />
    </div>
  );
}
