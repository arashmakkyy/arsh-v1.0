"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { ReactNode, UIEvent } from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion, type Transition, type Variants } from "motion/react";
import { Archive, ArchiveRestore, Bell, BellOff, BellRing, CalendarDays, Check, ChevronRight, CircleAlert, Link2, Megaphone, Plus } from "lucide-react";
import { AnimatedCounter } from "../../components/animated-counter";
import { AvatarGroup } from "../../components/avatar-group";
import { Badge } from "../../components/badge";
import { Button } from "../../components/button";
import { motionTokens } from "./motion";
import styles from "./page-header.classes";
import { writeClipboard } from "./use-copy-feedback";
import { PageHeaderView } from "./page-header-view";
import { CONDENSE_AT, EXPAND_AT, FilesPanel, IssuesPanel, LEAD_MIN, LEAD_RETURN, OverflowMenu, OverviewPanel, UpdatesPanel, panelSlide, quick, still } from "./page-header-helpers";
import type { PageHeaderIssue, PageHeaderProps, PageHeaderSection } from "./page-header-helpers";

export type { PageHeaderActivity, PageHeaderFile, PageHeaderIssue, PageHeaderMilestone, PageHeaderPerson, PageHeaderPersonMap, PageHeaderProps, PageHeaderSection, PageHeaderUpdate } from "./page-header-helpers";

const DEFAULT_SECTIONS: { value: PageHeaderSection; label: string }[] = [{ value: "overview", label: "Overview" }, { value: "issues", label: "Issues" }, { value: "updates", label: "Updates" }, { value: "files", label: "Files" }];

type Notice = { key: number; text: string; tone: "success" | "error" | "neutral" };
type MenuAction = { key: string; label: string; icon: ReactNode; onSelect: () => void; disabled?: boolean; separatorBefore?: boolean };

const blur = (px: number) => `blur(${px}px)`;
const icon = { size: 16, strokeWidth: 1.75, "aria-hidden": true } as const;
const panelFade: Variants = { enter: { opacity: 0, x: 0 }, center: { opacity: 1, x: 0, transition: { duration: motionTokens.duration.instant } }, exit: { opacity: 0, x: 0, transition: { duration: motionTokens.duration.instant } } };

export function PageHeader({
  title = "Untitled project", description = "", crumbs = ["Workspace", "Projects"], statusLabel = "On track", statusTone = "success", targetLabel, leadName,
  url = "", people = {}, sections = DEFAULT_SECTIONS, issues: initialIssues = [], updates: initialUpdates = [], files = [], milestones = [], activity = [],
  draftIssues = [], draftUpdates = [], doneAtStart = 0, authorId, className,
}: PageHeaderProps) {
  const id = useId();
  const reduce = useReducedMotion() ?? false;
  const bar = useRef<HTMLDivElement>(null);
  const secondary = useRef<HTMLDivElement>(null);
  const trailing = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const tabList = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const toggles = useRef(new Map<string, HTMLButtonElement>());
  const timers = useRef(new Set<number>());
  const counters = useRef({ issue: 0, update: 0, notice: 0 });
  const [view, setView] = useState<{ section: PageHeaderSection; direction: number }>({ section: "overview", direction: 1 });
  const [condensed, setCondensed] = useState(false);
  const [layout, setLayout] = useState({ measured: false, collapsed: false, animate: false });
  const [following, setFollowing] = useState(false);
  const [archived, setArchived] = useState(false);
  const [sharing, setSharing] = useState<"idle" | "sending" | "sent">("idle");
  const [issues, setIssues] = useState<PageHeaderIssue[]>(initialIssues);
  const [closing, setClosing] = useState<string[]>([]);
  const [done, setDone] = useState(doneAtStart);
  const [updates, setUpdates] = useState(initialUpdates);
  const [notice, setNotice] = useState<Notice | null>(null);
  const members = Object.values(people);
  const author = authorId ?? Object.keys(people)[0] ?? "";
  const order = (section: PageHeaderSection) => sections.findIndex(item => item.value === section);

  // Only the header width is observed, so a label that grows (Follow to Following) never folds the button you just pressed.
  // The first measurement applies at once; later width changes fold the actions with a spring.
  useEffect(() => {
    const row = bar.current, folded = secondary.current, fixed = trailing.current;
    if (!row || !folded || !fixed || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      const room = row.clientWidth - folded.offsetWidth - fixed.offsetWidth - 16;
      setLayout(current => {
        const collapsed = current.measured && current.collapsed ? room < LEAD_RETURN : room < LEAD_MIN;
        return current.measured && current.collapsed === collapsed ? current : { measured: true, collapsed, animate: current.measured };
      });
    });
    observer.observe(row);
    return () => observer.disconnect();
  }, []);
  useEffect(() => { const pending = timers.current; return () => pending.forEach(handle => window.clearTimeout(handle)); }, []);
  useEffect(() => {
    if (!notice) return;
    const handle = window.setTimeout(() => setNotice(null), 3200);
    return () => window.clearTimeout(handle);
  }, [notice]);
  // Keep the chosen tab in view when the list scrolls sideways on narrow screens.
  useEffect(() => {
    const list = tabList.current;
    const tab = list?.querySelector<HTMLElement>('[role="tab"][data-state="active"]');
    if (!list || !tab) return;
    const start = tab.offsetLeft - 12;
    const end = tab.offsetLeft + tab.offsetWidth + 12 - list.clientWidth;
    const behavior = reduce ? "auto" : "smooth";
    if (list.scrollLeft > start) list.scrollTo({ left: start, behavior });
    else if (list.scrollLeft < end) list.scrollTo({ left: end, behavior });
  }, [view.section, reduce]);

  function later(run: () => void, delay: number) {
    const handle = window.setTimeout(() => { timers.current.delete(handle); run(); }, delay);
    timers.current.add(handle);
  }
  function notify(text: string, tone: Notice["tone"] = "success") {
    counters.current.notice += 1;
    setNotice({ key: counters.current.notice, text, tone });
  }
  /** Switching sections while condensed shows the top of the new panel and keeps the compact bar. */
  function selectSection(next: PageHeaderSection, reveal = false) {
    setView(current => current.section === next ? current : { section: next, direction: order(next) > order(current.section) ? 1 : -1 });
    const node = scroller.current;
    if (node && (reveal || next !== view.section) && node.scrollTop > CONDENSE_AT + 1) node.scrollTop = CONDENSE_AT + 1;
  }
  function onScroll(event: UIEvent<HTMLDivElement>) {
    const top = event.currentTarget.scrollTop;
    setCondensed(current => (current ? top > EXPAND_AT : top > CONDENSE_AT));
  }
  function backToTop() {
    scroller.current?.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    titleRef.current?.focus({ preventScroll: true });
  }
  function toggleFollow() {
    const next = !following;
    setFollowing(next);
    notify(next ? `Following ${title}` : `Stopped following ${title}`, next ? "success" : "neutral");
  }
  function shareUpdate() {
    if (archived || sharing !== "idle") return;
    setSharing("sending");
    later(() => {
      const index = counters.current.update++;
      const key = `draft-${index}`;
      const body = draftUpdates[index % draftUpdates.length] ?? "Shared a project update.";
      setUpdates(list => [{ id: key, author, date: "Just now", tone: "success", status: "On track", body, fresh: true }, ...list]);
      setSharing("sent");
      selectSection("updates", true);
      notify("Update shared with the project team");
      later(() => setSharing("idle"), 1800);
      later(() => setUpdates(list => list.map(item => item.id === key ? { ...item, fresh: false } : item)), 1800);
    }, 700);
  }
  function createIssue() {
    if (archived) return;
    const index = counters.current.issue++;
    const issue: PageHeaderIssue = { id: `ISSUE-${101 + index}`, title: draftIssues[index % draftIssues.length] ?? "New project issue", owner: author, label: "Triage", fresh: true };
    setIssues(list => [issue, ...list]);
    selectSection("issues", true);
    notify(`${issue.id} created and assigned to you`);
    later(() => setIssues(list => list.map(item => item.id === issue.id ? { ...item, fresh: false } : item)), 1800);
  }
  function completeIssue(issue: PageHeaderIssue) {
    if (closing.includes(issue.id)) return;
    const index = issues.findIndex(item => item.id === issue.id);
    const remaining = issues.filter(item => item.id !== issue.id && !closing.includes(item.id));
    const neighbor = remaining[Math.min(index, remaining.length - 1)];
    setClosing(list => [...list, issue.id]);
    later(() => {
      const hadFocus = document.activeElement === toggles.current.get(issue.id);
      setIssues(list => list.filter(item => item.id !== issue.id));
      setClosing(list => list.filter(item => item !== issue.id));
      setDone(count => count + 1);
      notify(`${issue.id} marked done`);
      if (hadFocus) (neighbor ? toggles.current.get(neighbor.id) : scroller.current?.querySelector<HTMLElement>('[role="tabpanel"][data-state="active"]'))?.focus();
    }, 380);
  }
  function resetIssues() {
    setIssues(initialIssues);
    setDone(doneAtStart);
    notify("Issues restored", "neutral");
  }
  function toggleArchive() {
    const next = !archived;
    setArchived(next);
    notify(next ? "Project archived. New issues and updates are paused." : "Project restored", "neutral");
  }
  async function copyLink() {
    if (!url) { notify("No project link to copy", "error"); return; }
    try {
      await writeClipboard(url);
      notify("Link copied");
    } catch {
      notify("Couldn't copy the link. Try again from the address bar.", "error");
    }
  }
  function openCrumb(label: string) { notify(`${label} would open here.`, "neutral"); }

  const status = archived ? { tone: "neutral" as const, label: "Archived" } : { tone: statusTone, label: statusLabel };
  const menuActions: MenuAction[] = [
    ...(layout.collapsed ? [
      { key: "follow", label: following ? "Unfollow" : "Follow", icon: following ? <BellOff {...icon} /> : <Bell {...icon} />, onSelect: toggleFollow },
      { key: "share", label: "Share update", icon: <Megaphone {...icon} />, onSelect: shareUpdate, disabled: archived || sharing !== "idle" },
    ] : []),
    { key: "copy", label: "Copy link", icon: <Link2 {...icon} />, onSelect: copyLink, separatorBefore: layout.collapsed },
    { key: "archive", label: archived ? "Restore project" : "Archive project", icon: archived ? <ArchiveRestore {...icon} /> : <Archive {...icon} />, onSelect: toggleArchive },
  ];
  /** Leaving copy fades fast; arriving copy settles on the smooth spring with a short blur. */
  const swap = (entering: boolean): Transition => reduce ? still : { ...motionTokens.spring.smooth, opacity: { duration: entering ? motionTokens.duration.standard : motionTokens.duration.fast, ease: [...motionTokens.ease.standard], delay: entering ? .05 : 0 }, filter: { duration: entering ? motionTokens.duration.standard : motionTokens.duration.fast, ease: [...motionTokens.ease.standard] } };
  const shown = { opacity: 1, y: 0, scale: 1, filter: blur(0) };
  const project = { title, description, crumbs, targetLabel, leadName };

  return <PageHeaderView {...{ AnimatePresence, AnimatedCounter, AvatarGroup, Badge, Bell, BellRing, Button, CalendarDays, Check, ChevronRight, CircleAlert, FilesPanel, IssuesPanel, LayoutGroup, Megaphone, OverflowMenu, OverviewPanel, Plus, TabsPrimitive, UpdatesPanel, activity, archived, backToTop, bar, blur, className, closing, completeIssue, condensed, createIssue, done, files, following, icon, id, issues, layout, members, menuActions, milestones, motion, motionTokens, notice, onScroll, openCrumb, panelFade, panelSlide, people, project, quick, reduce, resetIssues, scroller, secondary, sections, selectSection, shareUpdate, sharing, shown, status, still, styles, swap, tabList, titleRef, toggleFollow, toggles, trailing, updates, view }} />;
}

export default PageHeader;
