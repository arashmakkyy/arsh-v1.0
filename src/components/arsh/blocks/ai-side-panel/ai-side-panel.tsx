import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { ClaudeLogo } from "./brand-icons";
import { SmallButton } from "./change-card";
import { cn } from "./cn";
import { DEFAULT_LABELS, type SidePanelLabels } from "./labels";
import { motionTokens, pickTransition } from "./motion";
import { PageView } from "./page-view";
import { PanelBody } from "./panel-body";
import {
  createScriptedResponder,
  DEFAULT_SUGGESTIONS,
  SAMPLE_PAGE,
} from "./sample-data";
import type {
  AppliedChange,
  AssistantIdentity,
  PanelPage,
  PanelResponder,
} from "./types";
import { useSidePanel } from "./use-side-panel";

export interface AiSidePanelProps {
  page?: PanelPage;
  respond?: PanelResponder;
  onApply?: (change: AppliedChange, page: PanelPage) => void;
  onUndo?: (change: AppliedChange, page: PanelPage) => void;
  defaultOpen?: boolean;
  suggestions?: string[];
  assistant?: AssistantIdentity;
  labels?: Partial<SidePanelLabels>;
  className?: string;
  style?: CSSProperties;
}

export function AiSidePanel({
  page: pageProp,
  respond,
  onApply,
  onUndo,
  defaultOpen = true,
  suggestions = DEFAULT_SUGGESTIONS,
  assistant,
  labels: labelOverrides,
  className,
  style,
}: AiSidePanelProps) {
  const labels = useMemo(
    () => ({ ...DEFAULT_LABELS, ...labelOverrides }),
    [labelOverrides],
  );
  const name = assistant?.name ?? "Assistant";
  const model = assistant?.model ?? "Claude Sonnet 5.5";
  const mark = assistant?.mark ?? <ClaudeLogo size={15} />;
  const scripted = useMemo(() => createScriptedResponder(), []);
  const panel = useSidePanel({
    initialPage: pageProp ?? SAMPLE_PAGE,
    respond: respond ?? scripted,
    labels,
    model,
    onApply,
    onUndo,
  });

  const [open, setOpen] = useState(defaultOpen);
  const [draft, setDraft] = useState("");
  const [sheet, setSheet] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const undoRef = useRef<HTMLButtonElement>(null);
  const reopenRef = useRef<HTMLButtonElement>(null);
  const applyRefs = useRef(new Map<number, HTMLButtonElement | null>());
  const panelId = useId();
  const reduced = useReducedMotion();

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const ro = new ResizeObserver(([entry]) => {
      if (entry) setSheet(entry.contentRect.width < 640);
    });
    ro.observe(root);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const signal = panel.focusSignal;
    if (!signal) return;
    if (signal.target === "undo") undoRef.current?.focus();
    else if (signal.target === "composer") inputRef.current?.focus();
    else if (signal.turnId != null)
      applyRefs.current.get(signal.turnId)?.focus();
  }, [panel.focusSignal]);

  const asked = new Set(panel.turns.map((t) => t.prompt));
  const unused = suggestions.filter((s) => !asked.has(s));
  const lastTurn = panel.turns[panel.turns.length - 1];
  const showSuggestions =
    !panel.busy && (!lastTurn || lastTurn.status !== "error");

  const submit = (prompt: string) => {
    setDraft("");
    void panel.ask(prompt);
  };

  const close = () => {
    setOpen(false);
    requestAnimationFrame(() => reopenRef.current?.focus());
  };

  const panelBody = (
    <PanelBody
      panel={panel}
      name={name}
      model={model}
      mark={mark}
      labels={labels}
      sheet={sheet}
      draft={draft}
      unused={unused}
      showSuggestions={showSuggestions}
      inputRef={inputRef}
      undoRef={undoRef}
      applyRefs={applyRefs}
      onDraftChange={setDraft}
      onSubmit={submit}
      onClose={close}
    />
  );

  return (
    <div
      ref={rootRef}
      style={style}
      className={cn(
        "relative flex h-full min-h-0 w-full overflow-hidden bg-[color-mix(in_oklab,var(--surface-muted)_38%,var(--background))] text-[13px] tracking-[-0.005em]",
        className,
      )}
    >
      <PageView
        page={panel.page}
        labels={labels}
        mark={mark}
        tintBlockId={panel.tintBlockId}
        activeSelectionBlockId={open ? panel.selection?.blockId : undefined}
        inert={sheet && open}
        onAskSelection={(sel) => {
          panel.addSelection(sel);
          setOpen(true);
        }}
      />
      <SmallButton
        ref={reopenRef}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={labels.openAssistant(name)}
        aria-hidden={open || undefined}
        tabIndex={open ? -1 : 0}
        onClick={() => setOpen(true)}
        className={cn(
          "absolute top-3.5 end-3.5 z-20 shadow-resting transition-opacity duration-200",
          open && "pointer-events-none opacity-0",
        )}
      >
        <span className="flex size-3.5 items-center justify-center">
          {mark}
        </span>
        {name}
      </SmallButton>
      {sheet ? (
        <AnimatePresence>
          {open ? (
            <>
              <motion.div
                aria-hidden
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduced ? 0 : 0.25 }}
                onClick={close}
                className="absolute inset-0 z-30 bg-[color-mix(in_oklab,var(--surface-muted)_72%,transparent)]"
              />
              <motion.div
                initial={{ y: reduced ? 0 : "100%" }}
                animate={{ y: 0 }}
                exit={{ y: reduced ? 0 : "100%" }}
                transition={pickTransition(
                  reduced,
                  motionTokens.spring.smooth,
                )}
                className="absolute inset-x-0 bottom-0 z-40 flex h-[74%] flex-col overflow-hidden rounded-t-3xl border border-border bg-surface shadow-floating"
              >
                <aside
                  id={panelId}
                  aria-label={name}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") close();
                  }}
                  className="flex min-h-0 flex-1 flex-col"
                >
                  {panelBody}
                </aside>
              </motion.div>
            </>
          ) : null}
        </AnimatePresence>
      ) : (
        <motion.div
          initial={false}
          animate={{ width: open ? 360 : 0 }}
          transition={pickTransition(reduced, {
            type: "spring",
            stiffness: 320,
            damping: 36,
            mass: 1,
          })}
          className="relative z-10 shrink-0 overflow-hidden"
        >
          <aside
            id={panelId}
            aria-label={name}
            aria-hidden={!open || undefined}
            onKeyDown={(e) => {
              if (e.key === "Escape") close();
            }}
            className="flex h-full w-[360px] flex-col border-s border-border-subtle bg-surface"
          >
            {panelBody}
          </aside>
        </motion.div>
      )}
      <p aria-live="polite" className="sr-only">
        {panel.announcement}
      </p>
    </div>
  );
}
