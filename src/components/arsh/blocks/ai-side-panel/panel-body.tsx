import { useEffect, useRef, type ReactNode, type RefObject } from "react";
import { cn } from "./cn";
import type { SidePanelLabels } from "./labels";
import { MUTED } from "./page-view";
import {
  Composer,
  PanelHeader,
  SuggestionChips,
  UndoPill,
} from "./panel-parts";
import { TurnView } from "./turn-view";
import type { useSidePanel } from "./use-side-panel";

interface Props {
  panel: ReturnType<typeof useSidePanel>;
  name: string;
  model: string;
  mark: ReactNode;
  labels: SidePanelLabels;
  sheet: boolean;
  draft: string;
  unused: string[];
  showSuggestions: boolean;
  inputRef: RefObject<HTMLInputElement | null>;
  undoRef: RefObject<HTMLButtonElement | null>;
  applyRefs: RefObject<Map<number, HTMLButtonElement | null>>;
  onDraftChange: (v: string) => void;
  onSubmit: (prompt: string) => void;
  onClose: () => void;
}

export function PanelBody({
  panel,
  name,
  model,
  mark,
  labels,
  sheet,
  draft,
  unused,
  showSuggestions,
  inputRef,
  undoRef,
  applyRefs,
  onDraftChange,
  onSubmit: submit,
  onClose: close,
}: Props) {
  const threadRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const thread = threadRef.current;
    if (thread) thread.scrollTop = thread.scrollHeight;
  }, [panel.turns]);
  return (
    <>
      <PanelHeader
        name={name}
        model={model}
        mark={mark}
        labels={labels}
        selection={panel.selection}
        sheet={sheet}
        onClose={close}
        onClearSelection={() => panel.setSelection(null)}
      />
      <div ref={threadRef} className="min-h-0 flex-1 overflow-y-auto">
        <div className="flex min-h-full flex-col px-4 pt-4 pb-[52px]">
          {panel.turns.length === 0 ? (
            <div className="mt-auto flex flex-col gap-1.5">
              <p className="text-[13px] leading-[1.45] font-medium text-foreground">
                {labels.askAbout(panel.page.title)}
              </p>
              <p className={cn("mb-3 text-[12px] leading-[1.5]", MUTED)}>
                {labels.emptyNote}
              </p>
              <SuggestionChips suggestions={unused} onPick={submit} />
            </div>
          ) : (
            <>
              <ol
                aria-label={labels.conversationLabel}
                className="flex flex-col gap-[18px]"
              >
                {panel.turns.map((turn) => (
                  <TurnView
                    key={turn.id}
                    turn={turn}
                    mark={mark}
                    labels={labels}
                    model={model}
                    before={
                      turn.changeBefore ??
                      panel.page.blocks.find(
                        (b) => b.id === turn.change?.blockId,
                      )
                    }
                    applyRef={{
                      get current() {
                        return applyRefs.current.get(turn.id) ?? null;
                      },
                      set current(el: HTMLButtonElement | null) {
                        applyRefs.current.set(turn.id, el);
                      },
                    }}
                    onApply={() => panel.applyChange(turn)}
                    onDiscard={() => panel.discardChange(turn)}
                    onRetry={() => submit(turn.prompt)}
                  />
                ))}
              </ol>
              {showSuggestions && unused.length ? (
                <div className="mt-[18px]">
                  <SuggestionChips suggestions={unused} onPick={submit} />
                </div>
              ) : null}
            </>
          )}
        </div>
      </div>
      <div className="shrink-0 px-3 pb-3">
        {panel.lastApplied ? (
          <div className="pb-2">
            <UndoPill
              label={panel.lastApplied.label}
              labels={labels}
              pillRef={undoRef}
              onUndo={panel.undoChange}
            />
          </div>
        ) : null}
        <Composer
          value={draft}
          busy={panel.busy}
          sheet={sheet}
          labels={labels}
          inputRef={inputRef}
          onChange={onDraftChange}
          onSubmit={() => submit(draft)}
          onStop={panel.stop}
        />
      </div>
    </>
  );
}
