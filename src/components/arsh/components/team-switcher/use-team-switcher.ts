"use client";
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { parseInvite } from "./join-view";
import { createdWorkspace, sampleWorkspaces } from "./samples";
import { DEFAULT_LABELS, fill, planLine, slugify } from "./types";
import type { TeamSwitcherProps, Workspace } from "./types";
export type View = "list" | "create" | "join";
const delay = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const timer = window.setTimeout(resolve, ms);
    signal.addEventListener("abort", () => {
      window.clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    });
  });
export function useTeamSwitcher(props: TeamSwitcherProps) {
  const { workspaces: workspacesProp = sampleWorkspaces, value, defaultValue, onValueChange, onSwitch, onCreateWorkspace, onJoinWorkspace, open: openProp, defaultOpen = false, onOpenChange, globalShortcuts = false, simulatedDelay = 650 } = props;
  const labels = useMemo(() => ({ ...DEFAULT_LABELS, ...props.labels }), [props.labels]);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [added, setAdded] = useState<Workspace[]>([]);
  const list = useMemo(() => {
    const seen = new Set<string>();
    return [...workspacesProp, ...added].filter((w) => (seen.has(w.id) ? false : (seen.add(w.id), true)));
  }, [workspacesProp, added]);
  const [currentId, setCurrentId] = useState(defaultValue ?? workspacesProp[0]?.id ?? "");
  const current = list.find((w) => w.id === (value ?? currentId)) ?? list[0]!;
  const [openState, setOpenState] = useState(defaultOpen);
  const open = openProp ?? openState;
  const [view, setView] = useState<View>("list");
  const [direction, setDirection] = useState(1);
  const [query, setQuery] = useState("");
  const [highlight, setHighlight] = useState<string>(current.id);
  const [switching, setSwitching] = useState<Workspace | null>(null);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [createName, setCreateName] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const [mac] = useState(() => typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent));
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const listboxRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef(new Map<string, HTMLDivElement>());
  const abortRef = useRef<AbortController | null>(null);
  const seqRef = useRef(0);
  const [highlightBox, setHighlightBox] = useState({ top: 4, height: 48 });
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter((w) => [w.name, w.plan ?? "", w.role ?? ""].some((f) => f.toLowerCase().includes(q)));
  }, [list, query]);
  const itemKeys = useMemo(() => [...filtered.map((w) => w.id), "create", "join"], [filtered]);
  useEffect(() => {
    if (open && view === "list" && !itemKeys.includes(highlight)) {
      setHighlight(itemKeys[0] ?? "create");
    }
  }, [open, view, itemKeys, highlight]);
  const measureHighlight = () => {
    const row = rowRefs.current.get(highlight);
    const box = listboxRef.current;
    if (!row || !box) return;
    const rowRect = row.getBoundingClientRect();
    const boxRect = box.getBoundingClientRect();
    setHighlightBox({ top: rowRect.top - boxRect.top, height: rowRect.height });
  };
  useLayoutEffect(measureHighlight, [highlight, open, view, filtered]);
  useEffect(() => {
    const row = rowRefs.current.get(highlight);
    const scroller = scrollRef.current;
    if (!row || !scroller || !scroller.contains(row)) return;
    const top = row.offsetTop;
    if (top < scroller.scrollTop) scroller.scrollTop = top - 4;
    else if (top + row.offsetHeight > scroller.scrollTop + scroller.clientHeight)
      scroller.scrollTop = top + row.offsetHeight - scroller.clientHeight + 4;
  }, [highlight]);
  const setOpen = (next: boolean) => {
    if (openProp === undefined) setOpenState(next);
    onOpenChange?.(next);
  };
  const openMenu = () => {
    setView("list");
    setQuery("");
    setFormError(null);
    setHighlight(current.id);
    setOpen(true);
    requestAnimationFrame(() => searchRef.current?.focus());
  };
  const closeMenu = (returnFocus = false) => {
    setOpen(false);
    if (returnFocus) requestAnimationFrame(() => triggerRef.current?.focus());
  };
  const goView = (next: View) => {
    setDirection(next === "list" ? -1 : 1);
    setFormError(null);
    setView(next);
    if (next === "list") requestAnimationFrame(() => searchRef.current?.focus());
  };
  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) closeMenu();
    };
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, openProp]);
  const switchTo = async (workspace: Workspace, prefix = "") => {
    if (workspace.id === current.id && !prefix) {
      closeMenu(true);
      return;
    }
    closeMenu(true);
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const seq = ++seqRef.current;
    setSwitching(workspace);
    setAnnouncement(fill(labels.switchingTo, { name: workspace.name }));
    try {
      if (onSwitch) await onSwitch(workspace, controller.signal);
      else await delay(simulatedDelay, controller.signal);
      if (seq !== seqRef.current) return;
      if (value === undefined) setCurrentId(workspace.id);
      onValueChange?.(workspace.id, workspace);
      setAnnouncement(`${prefix ? `${prefix} ` : ""}${fill(labels.switchedTo, { name: workspace.name })}${onSwitch ? "" : ` ${labels.simulatedLoaded}`}`);
    } catch (error) {
      if (seq !== seqRef.current) return;
      if ((error as Error)?.name !== "AbortError")
        setAnnouncement(error instanceof Error && error.message ? error.message : labels.switchFailed);
    } finally {
      if (seq === seqRef.current) setSwitching(null);
    }
  };
  const submitForm = async (kind: "create" | "join", input: string) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const seq = ++seqRef.current;
    setBusy(true);
    setFormError(null);
    const simulated = kind === "create" ? !onCreateWorkspace : !onJoinWorkspace;
    try {
      let workspace: Workspace | void;
      if (kind === "create") {
        workspace = onCreateWorkspace
          ? await onCreateWorkspace(input, controller.signal)
          : await delay(900, controller.signal).then(() => createdWorkspace(slugify(input) || "workspace", input));
      } else {
        workspace = onJoinWorkspace
          ? await onJoinWorkspace(input, controller.signal)
          : await delay(900, controller.signal).then(() => parseInvite(input) ?? undefined);
      }
      if (seq !== seqRef.current) return;
      const verb = kind === "create" ? labels.created : labels.joined;
      if (workspace) {
        setAdded((prev) => (prev.some((w) => w.id === workspace!.id) ? prev : [...prev, workspace!]));
        const prefix = simulated
          ? fill(verb, { name: workspace.name })
          : fill(verb, { name: workspace.name }).replace(/\s*\(.*\)\./, ".");
        await switchTo(workspace, prefix);
      } else {
        closeMenu(true);
        setAnnouncement(simulated ? fill(verb, { name: input }) : fill(verb, { name: input }).replace(/\s*\(.*\)\./, "."));
      }
    } catch (error) {
      if (seq === seqRef.current && (error as Error)?.name !== "AbortError")
        setFormError(error instanceof Error && error.message ? error.message : labels.switchFailed);
    } finally {
      if (seq === seqRef.current) setBusy(false);
    }
  };
  const activate = (key: string) => {
    if (key === "create") {
      setCreateName(filtered.length === 0 ? query.trim() : "");
      goView("create");
    } else if (key === "join") goView("join");
    else {
      const workspace = list.find((w) => w.id === key);
      if (workspace) void switchTo(workspace);
    }
  };
  const onRootKeyDown = (event: KeyboardEvent) => {
    if ((event.metaKey || event.ctrlKey) && /^[1-9]$/.test(event.key)) {
      const workspace = list[Number(event.key) - 1];
      if (workspace) {
        event.preventDefault();
        void switchTo(workspace);
      }
      return;
    }
    if (event.key === "Escape" && open) {
      event.preventDefault();
      if (view !== "list") goView("list");
      else if (query) setQuery("");
      else closeMenu(true);
    }
  };
  useEffect(() => {
    if (!globalShortcuts) return;
    const onKey = (event: globalThis.KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && /^[1-9]$/.test(event.key)) {
        const workspace = list[Number(event.key) - 1];
        if (workspace) {
          event.preventDefault();
          void switchTo(workspace);
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [globalShortcuts, list, current.id]);
  const onSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    const index = itemKeys.indexOf(highlight);
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      setHighlight(itemKeys[(index + step + itemKeys.length) % itemKeys.length]!);
    } else if (event.key === "Home" && !query) {
      event.preventDefault();
      setHighlight(itemKeys[0]!);
    } else if (event.key === "End" && !query) {
      event.preventDefault();
      setHighlight(itemKeys[itemKeys.length - 1]!);
    } else if (event.key === "Enter") {
      event.preventDefault();
      activate(highlight);
    }
  };
  const display = switching ?? current;
  const detail = planLine(display, labels);
  const rowId = (key: string) => `team-switcher-${uid}-${key}`;
  return {
    labels, uid, list, current, open, view, direction, query, setQuery,
    highlight, setHighlight, switching, busy, formError, createName,
    announcement, mac, rootRef, triggerRef, searchRef, listboxRef,
    scrollRef, rowRefs, highlightBox, filtered, measureHighlight,
    openMenu, closeMenu, goView, switchTo, submitForm, activate,
    onRootKeyDown, onSearchKeyDown, display, detail, rowId,
  };
}
