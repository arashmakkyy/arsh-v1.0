import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { fill } from "./labels";
import { guessGroup, sampleCaptured, sampleMemories, todayIso } from "./sample-data";
import type {
  AgentMemoryLabels,
  AgentMemoryProps,
  CapturedMemory,
  MemoryGroupId,
  MemoryItem,
} from "./types";

export interface UndoEntry {
  memory: MemoryItem;
  index: number;
  groupIndex: number;
  expiresAt: number;
}

export function useMemory(props: AgentMemoryProps, labels: AgentMemoryLabels) {
  const [items, setItems] = useState<MemoryItem[]>(props.memories ?? sampleMemories);
  const [capturedQueue, setCapturedQueue] = useState<CapturedMemory[]>(
    props.captured === undefined ? sampleCaptured : (props.captured ?? []),
  );
  const [savedTo, setSavedTo] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | MemoryGroupId>("all");
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [undos, setUndos] = useState<UndoEntry[]>([]);
  const [now, setNow] = useState(() => Date.now());
  const [settings, setSettings] = useState({
    savedMemories: props.settings?.savedMemories ?? true,
    chatHistory: props.settings?.chatHistory ?? true,
  });
  const [highlightId, setHighlightId] = useState<string | null>(null);
  const [addStatus, setAddStatus] = useState<
    { kind: "sorting" | "done" | "error"; text: string } | null
  >(null);
  const [announcement, setAnnouncement] = useState("");
  const undoSeconds = props.undoSeconds ?? 5;
  const timers = useRef<number[]>([]);

  useEffect(() => {
    if (props.memories) setItems(props.memories);
  }, [props.memories]);
  useEffect(() => {
    if (props.captured !== undefined) setCapturedQueue(props.captured ?? []);
  }, [props.captured]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);

  const groupLabel = useCallback(
    (id: MemoryGroupId) =>
      (props.groups ?? []).find((g) => g.id === id)?.label ??
      ({ about: "You", preferences: "Preferences", projects: "Projects", people: "People" } as const)[id],
    [props.groups],
  );

  const flash = useCallback(
    (id: string) => {
      setHighlightId(id);
      later(() => setHighlightId((h) => (h === id ? null : h)), 1400);
    },
    [later],
  );

  const insert = useCallback((list: MemoryItem[], memory: MemoryItem) => {
    const at = list.findIndex((m) => m.group === memory.group);
    if (at < 0) return [...list, memory];
    return [...list.slice(0, at), memory, ...list.slice(at)];
  }, []);

  const fileCaptured = useCallback(() => {
    const next = capturedQueue[0];
    if (!next) return;
    if (filter !== "all" && filter !== next.memory.group) setFilter("all");
    if (searchOpen) {
      setSearchOpen(false);
      setQuery("");
    }
    const memory = items.some((m) => m.id === next.memory.id)
      ? { ...next.memory, id: `${next.memory.id}-${Date.now()}` }
      : next.memory;
    const list = insert(items, memory);
    setItems(list);
    setCapturedQueue((q) => q.slice(1));
    setSavedTo(fill(labels.savedTo, { group: groupLabel(memory.group) }));
    later(() => setSavedTo(null), 2200);
    flash(memory.id);
    setAnnouncement(
      `${fill(labels.savedTo, { group: groupLabel(memory.group) })}: ${memory.text}`,
    );
    void props.onChange?.(list, { type: "capture", memory });
  }, [capturedQueue, filter, searchOpen, items, insert, labels, groupLabel, later, flash, props]);

  const saveEdit = useCallback(
    async (memory: MemoryItem, text: string) => {
      if (!text || text === memory.text) {
        setEditingId(null);
        return;
      }
      const updated = { ...memory, text };
      const list = items.map((m) => (m.id === memory.id ? updated : m));
      setSaving(true);
      setEditError(null);
      try {
        if (props.onChange) await props.onChange(list, { type: "edit", memory: updated, previous: memory });
        else await new Promise((r) => setTimeout(r, 350));
        setItems(list);
        setEditingId(null);
        setAnnouncement(`Saved: ${text}`);
      } catch (error) {
        setEditError(error instanceof Error ? error.message : "Could not save. Try again.");
      } finally {
        setSaving(false);
      }
    },
    [items, props],
  );

  const forget = useCallback(
    (memory: MemoryItem) => {
      const index = items.findIndex((m) => m.id === memory.id);
      setItems(items.filter((m) => m.id !== memory.id));
      const groupIndex = items.filter((m) => m.group === memory.group).findIndex((m) => m.id === memory.id);
      setUndos((u) => [...u, { memory, index, groupIndex, expiresAt: Date.now() + undoSeconds * 1000 }]);
      setAnnouncement(
        `Forgot "${memory.text}". Undo within ${undoSeconds} seconds.`,
      );
    },
    [items, undoSeconds],
  );

  const undo = useCallback((entry: UndoEntry) => {
    setUndos((u) => u.filter((e) => e !== entry));
    setItems((list) => {
      const next = [...list];
      next.splice(Math.min(entry.index, next.length), 0, entry.memory);
      return next;
    });
    setAnnouncement(`Restored "${entry.memory.text}".`);
  }, []);

  // One shared 200ms tick while an undo window is open.
  useEffect(() => {
    if (!undos.length) return;
    const tick = window.setInterval(() => setNow(Date.now()), 200);
    return () => window.clearInterval(tick);
  }, [undos.length]);

  useEffect(() => {
    const expired = undos.filter((e) => e.expiresAt <= now);
    if (!expired.length) return;
    setUndos((u) => u.filter((e) => e.expiresAt > now));
    for (const entry of expired) {
      void props.onChange?.(items, { type: "forget", memory: entry.memory });
    }
  }, [now, undos, items, props]);

  const addMemory = useCallback(
    async (raw: string, capacity: number) => {
      const text = raw.trim().replace(/\.$/, "");
      if (!text) return false;
      const used = items.reduce((sum, m) => sum + m.text.length, 0);
      if (used + text.length > capacity) {
        setAddStatus({ kind: "error", text: labels.memoryFull });
        setAnnouncement(labels.memoryFull);
        return false;
      }
      setAddStatus({ kind: "sorting", text: labels.sorting });
      try {
        const group = await (props.classify ?? guessGroup)(text);
        const person = items.find(
          (m) => m.person && text.toLowerCase().includes(m.person.name.toLowerCase()),
        )?.person;
        const memory: MemoryItem = {
          id: `m-${Date.now()}`,
          text,
          group,
          source: { kind: "manual", date: todayIso() },
          ...(person ? { person } : {}),
        };
        const list = insert(items, memory);
        if (props.onChange) await props.onChange(list, { type: "add", memory });
        setItems(list);
        if (filter !== "all" && filter !== group) setFilter("all");
        if (searchOpen) {
          setSearchOpen(false);
          setQuery("");
        }
        flash(memory.id);
        const done = fill(labels.addedTo, { group: groupLabel(group) });
        setAddStatus({ kind: "done", text: done });
        later(() => setAddStatus(null), 3200);
        setAnnouncement(
          props.classify
            ? `${done}.`
            : `${done}. In this preview, a keyword guess picked the group.`,
        );
        return true;
      } catch (error) {
        const message = error instanceof Error ? error.message : "Could not add that memory.";
        setAddStatus({ kind: "error", text: message });
        setAnnouncement(message);
        return false;
      }
    },
    [items, labels, props, insert, filter, searchOpen, flash, groupLabel, later],
  );

  const toggle = useCallback(
    (setting: "savedMemories" | "chatHistory", on: boolean) => {
      setSettings((s) => ({ ...s, [setting]: on }));
      props.onToggle?.(setting, on);
      setAnnouncement(
        setting === "savedMemories"
          ? on
            ? "Saved memories on"
            : "Saved memories paused"
          : on
            ? "Chat history on"
            : "Chat history paused",
      );
    },
    [props],
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((m) => {
      if (q) return m.text.toLowerCase().includes(q);
      return filter === "all" || m.group === filter;
    });
  }, [items, filter, query]);

  return {
    items, captured: capturedQueue[0] ?? null, savedTo, filter, setFilter,
    searchOpen, setSearchOpen, query, setQuery, editingId, setEditingId,
    saving, editError, setEditError, undos, now, settings, highlightId,
    addStatus, announcement, setAnnouncement, visible,
    fileCaptured, saveEdit, forget, undo, addMemory, toggle, groupLabel,
  };
}
