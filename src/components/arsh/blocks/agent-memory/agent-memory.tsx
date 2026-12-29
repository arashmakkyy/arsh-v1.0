import * as Tooltip from "@radix-ui/react-tooltip";
import { CirclePause, Plus, TriangleAlert, Check } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { DEFAULT_LABELS, fill } from "./labels";
import { Meter, SettingRow } from "./parts";
import { MemoryList } from "./list";
import { memoryGroups, sampleCapacity } from "./sample-data";
import { CapturePill, FilterBar } from "./toolbar";
import type { AgentMemoryProps, MemoryItem } from "./types";
import { useMemory } from "./use-memory";

export function AgentMemory(props: AgentMemoryProps) {
  const labels = useMemo(() => ({ ...DEFAULT_LABELS, ...props.labels }), [props.labels]);
  const groups = props.groups ?? memoryGroups;
  const capacity = props.capacity ?? sampleCapacity;
  const assistantName = props.assistantName ?? "Claude";
  const undoSeconds = props.undoSeconds ?? 5;
  const mem = useMemory(props, labels);
  const reduced = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [addText, setAddText] = useState("");
  const [fadeBottom, setFadeBottom] = useState(false);
  const [fadeTop, setFadeTop] = useState(false);

  const used = mem.items.reduce((sum, m) => sum + m.text.length, 0);
  const percent = Math.min(100, Math.round((used / capacity) * 100));
  const paused = !mem.settings.savedMemories;
  const searching = mem.query.trim().length > 0;

  const updateFades = () => {
    const el = listRef.current;
    if (!el) return;
    setFadeTop(el.scrollTop > 4);
    setFadeBottom(el.scrollTop + el.clientHeight < el.scrollHeight - 4);
  };
  useEffect(updateFades, [mem.visible.length, mem.filter, mem.query, mem.undos.length]);

  useEffect(() => {
    if (!searching) return;
    const n = mem.visible.length;
    mem.setAnnouncement(n === 1 ? "1 memory matches" : `${n} memories match`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mem.query]);

  useEffect(() => {
    if (!mem.highlightId) return;
    const timer = window.setTimeout(() => {
      rootRef.current
        ?.querySelector(`[data-memory-row="${mem.highlightId}"]`)
        ?.scrollIntoView({ block: "nearest", behavior: reduced ? "auto" : "smooth" });
    }, 380);
    return () => window.clearTimeout(timer);
  }, [mem.highlightId, reduced]);

  const focusRowButton = (kind: "Edit" | "Forget", memory: MemoryItem) => {
    requestAnimationFrame(() => {
      rootRef.current
        ?.querySelector<HTMLButtonElement>(
          `button[aria-label^="${kind} memory: ${CSS.escape(memory.text.slice(0, 24))}"]`,
        )
        ?.focus();
    });
  };

  return (
    <Tooltip.Provider delayDuration={350}>
      <div ref={rootRef} className={`@container mx-auto w-full max-w-[640px] ${props.className ?? ""}`}>
        <div className="rounded-[20px] border border-border-subtle bg-surface text-foreground @max-[440px]:rounded-none @max-[440px]:border-0">
          <div className="flex items-start justify-between gap-4 px-5 pb-2 pt-5 @max-[440px]:px-4">
            <div className="min-w-0">
              <h2 className="font-display text-[15px] font-medium leading-[16.5px] tracking-[-0.011em]">
                {labels.title}
              </h2>
              <p className="mt-0.5 text-[13px] leading-5 text-secondary">
                {fill(labels.savedBy, { assistant: assistantName })}
              </p>
            </div>
            <Meter percent={percent} fullLabel={labels.full} warn={percent >= 90} />
          </div>

          <div className="px-5 @max-[440px]:px-4">
            <SettingRow
              id="am-saved"
              title={labels.savedMemories}
              line={mem.settings.savedMemories ? labels.savedMemoriesOn : labels.savedMemoriesOff}
              checked={mem.settings.savedMemories}
              onCheckedChange={(on) => mem.toggle("savedMemories", on)}
              divider
            />
            <SettingRow
              id="am-history"
              title={labels.chatHistory}
              line={mem.settings.chatHistory ? labels.chatHistoryOn : labels.chatHistoryOff}
              checked={mem.settings.chatHistory}
              onCheckedChange={(on) => mem.toggle("chatHistory", on)}
            />
          </div>

          <div className="border-t border-border-subtle">
            <FilterBar
              groups={groups}
              filter={mem.filter}
              onFilter={mem.setFilter}
              labels={labels}
              searchOpen={mem.searchOpen}
              query={mem.query}
              onOpenSearch={() => mem.setSearchOpen(true)}
              onCloseSearch={() => {
                mem.setSearchOpen(false);
                mem.setQuery("");
              }}
              onQuery={mem.setQuery}
            />
            {!paused ? (
              <CapturePill
                captured={mem.captured}
                savedTo={mem.savedTo}
                groupLabel={mem.groupLabel}
                labels={labels}
                onFile={mem.fileCaptured}
              />
            ) : null}
            {paused ? (
              <p className="flex items-center gap-2 px-5 pt-3 text-[13px] leading-5 text-secondary @max-[440px]:px-4">
                <CirclePause aria-hidden className="size-4 shrink-0 text-muted" />
                {fill(labels.pausedNote, { assistant: assistantName })}
              </p>
            ) : null}

            <div
              ref={listRef}
              onScroll={updateFades}
              className={`mt-2 max-h-[314px] overflow-y-auto px-2 pb-2.5 ${
                fadeBottom && fadeTop
                  ? "[mask-image:linear-gradient(to_bottom,transparent,black_28px,black_calc(100%-28px),transparent)]"
                  : fadeBottom
                    ? "[mask-image:linear-gradient(to_bottom,black_calc(100%-32px),transparent)]"
                    : fadeTop
                      ? "[mask-image:linear-gradient(to_bottom,transparent,black_28px)]"
                      : ""
              }`}
            >
              <div className={paused ? "opacity-55" : undefined}>
                <MemoryList
                  scrollRef={listRef}
                  groups={groups}
                  visible={mem.visible}
                  undos={mem.undos}
                  filter={mem.filter}
                  searching={searching}
                  query={mem.query}
                  labels={labels}
                  editingId={mem.editingId}
                  saving={mem.saving}
                  editError={mem.editError}
                  highlightId={mem.highlightId}
                  now={mem.now}
                  undoSeconds={undoSeconds}
                  onEdit={(memory) => {
                    mem.setEditError(null);
                    mem.setEditingId(memory.id);
                  }}
                  onForget={mem.forget}
                  onSave={async (memory, text) => {
                    await mem.saveEdit(memory, text);
                    focusRowButton("Edit", { ...memory, text });
                  }}
                  onCancelEdit={(memory) => {
                    mem.setEditingId(null);
                    focusRowButton("Edit", memory);
                  }}
                  onUndo={(entry) => {
                    mem.undo(entry);
                    focusRowButton("Forget", entry.memory);
                  }}
                />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 border-t border-border-subtle px-5 py-2.5 @max-[440px]:px-4">
            <Plus aria-hidden className="size-4 shrink-0 text-muted" />
            <label className="sr-only" htmlFor="am-add">
              {labels.addMemory}
            </label>
            <input
              id="am-add"
              value={addText}
              maxLength={200}
              placeholder={labels.addMemory}
              onChange={(e) => setAddText(e.target.value)}
              onKeyDown={async (e) => {
                if (e.key !== "Enter") return;
                e.preventDefault();
                if (await mem.addMemory(addText, capacity)) setAddText("");
              }}
              className="h-9 min-w-0 flex-1 bg-transparent text-[13px] text-foreground outline-none placeholder:text-muted"
            />
            <AnimatePresence mode="wait" initial={false}>
              {mem.addStatus ? (
                <motion.p
                  key={mem.addStatus.text}
                  initial={{ opacity: 0, y: reduced ? 0 : 2 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reduced ? 0 : 0.16 }}
                  className={`flex shrink-0 items-center gap-1.5 text-[13px] ${
                    mem.addStatus.kind === "done"
                      ? "text-success"
                      : mem.addStatus.kind === "error"
                        ? "text-danger"
                        : "animate-pulse text-muted"
                  }`}
                >
                  {mem.addStatus.kind === "done" ? (
                    <Check aria-hidden className="size-3.5" />
                  ) : mem.addStatus.kind === "error" ? (
                    <TriangleAlert aria-hidden className="size-3.5" />
                  ) : null}
                  {mem.addStatus.text}
                </motion.p>
              ) : null}
            </AnimatePresence>
          </div>

          <p className="sr-only" role="status" aria-live="polite">
            {mem.announcement}
          </p>
        </div>
      </div>
    </Tooltip.Provider>
  );
}

export default AgentMemory;
