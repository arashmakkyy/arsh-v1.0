import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import type { HeroAuroraIssue, HeroAuroraReport, HeroAuroraTeam } from "./types";

export interface RowIssue extends HeroAuroraIssue {
  /** True while the report is still being read/routed. */
  routing?: boolean;
  /** Stable row key across the routing swap. */
  rowKey: string;
}

export type StartState = "idle" | "busy" | "done" | "retry";

interface Options {
  teams: readonly HeroAuroraTeam[];
  issues: readonly HeroAuroraIssue[];
  reports: readonly HeroAuroraReport[];
  routedToday: number;
  routeDelay: number;
  shortcut: string | null;
  onStart?: () => void | Promise<void>;
  onRoute?: (issue: HeroAuroraIssue) => void;
  sectionRef: React.RefObject<HTMLElement | null>;
}

const MAX_ROWS = 9;

export function useHeroAurora(opts: Options) {
  const { teams, issues, reports, routeDelay, shortcut, onStart, onRoute, sectionRef } = opts;
  const reduced = useReducedMotion();
  const [rows, setRows] = useState<RowIssue[]>(() =>
    issues.slice(0, MAX_ROWS).map((issue) => ({ ...issue, rowKey: issue.id })),
  );
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [routed, setRouted] = useState(opts.routedToday);
  const [announcement, setAnnouncement] = useState("");
  const [startState, setStartState] = useState<StartState>("idle");
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);

  const reportIndex = useRef(0);
  const serial = useRef(0);
  const timers = useRef<number[]>([]);
  const seenRef = useRef(false);
  const routingRef = useRef(false);
  const counters = useRef<Map<string, number>>(new Map());
  const callbacks = useRef({ onStart, onRoute });
  callbacks.current = { onStart, onRoute };

  const later = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timers.current.push(id);
  }, []);

  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  const nextId = useCallback(
    (teamId: string) => {
      const team = teams.find((t) => t.id === teamId) ?? teams[0];
      if (!team) return "NEW-1";
      let next = counters.current.get(teamId);
      if (next === undefined) {
        next = 0;
        for (const issue of issues) {
          if (issue.team !== teamId) continue;
          const n = Number(issue.id.split("-").pop());
          if (Number.isFinite(n) && n > next) next = n;
        }
      }
      next += 1;
      counters.current.set(teamId, next);
      return `${team.key}-${next}`;
    },
    [issues, teams],
  );

  const fileReport = useCallback(() => {
    if (routingRef.current || reports.length === 0) return;
    const report = reports[reportIndex.current % reports.length];
    if (!report) return;
    reportIndex.current += 1;
    routingRef.current = true;
    serial.current += 1;
    const rowKey = `report-${serial.current}`;
    const pending: RowIssue = {
      id: "",
      title: report.title,
      team: report.team,
      assignee: report.assignee,
      age: "now",
      reasons: report.reasons,
      routing: true,
      rowKey,
    };
    setRows((prev) => [pending, ...prev].slice(0, MAX_ROWS));
    setSelectedKey(rowKey);
    setAnnouncement(`New report: ${report.title}. Routing.`);
    const delay = (reduced ? Math.min(routeDelay, 0.6) : routeDelay) * 1000;
    later(() => {
      const id = nextId(report.team);
      const issue: HeroAuroraIssue = { ...report, id, age: "now" };
      setRows((prev) =>
        prev.map((row) => (row.rowKey === rowKey ? { ...issue, rowKey } : row)),
      );
      setRouted((n) => n + 1);
      const team = teams.find((t) => t.id === report.team);
      setAnnouncement(
        `Routed to ${team?.name ?? report.team} as ${id}, assigned to ${report.assignee}`,
      );
      routingRef.current = false;
      callbacks.current.onRoute?.(issue);
    }, delay);
  }, [later, nextId, reduced, reports, routeDelay, teams]);

  // Ambient light pauses off screen / hidden tab; first arrival waits to be seen.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setVisible(entry.isIntersecting);
        setPaused(!entry.isIntersecting || document.hidden);
        if (entry.isIntersecting && !seenRef.current) {
          seenRef.current = true;
          later(fileReport, 700);
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    const onVis = () => setPaused(document.hidden || !seenRef.current);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [fileReport, later, sectionRef]);

  // Single-key shortcut files a test issue while the hero is on screen.
  useEffect(() => {
    if (!shortcut || !visible) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key.toLowerCase() !== shortcut.toLowerCase()) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.isContentEditable || /INPUT|TEXTAREA|SELECT/.test(target.tagName))) return;
      fileReport();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [fileReport, shortcut, visible]);

  const start = useCallback(async () => {
    if (startState === "busy" || startState === "done") return;
    setStartState("busy");
    try {
      if (callbacks.current.onStart) {
        await callbacks.current.onStart();
      } else {
        await new Promise((resolve) => later(() => resolve(undefined), 1100));
      }
      setStartState("done");
      setAnnouncement(
        callbacks.current.onStart
          ? "Workspace ready."
          : "Workspace ready. This preview is simulated, no workspace was created.",
      );
    } catch {
      setStartState("retry");
      setAnnouncement("Could not create the workspace. Try again.");
    }
  }, [later, startState]);

  const selected = rows.find((row) => row.rowKey === selectedKey) ?? rows[0] ?? null;

  return {
    rows,
    selected,
    selectedKey: selected?.rowKey ?? null,
    select: setSelectedKey,
    routed,
    announcement,
    startState,
    start,
    fileReport,
    paused,
  };
}
