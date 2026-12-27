"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import type { FocusEvent, ReactNode } from "react";
import * as DropdownPrimitive from "@radix-ui/react-dropdown-menu";
import { AnimatePresence, motion, type Transition, type Variants } from "motion/react";
import { Circle, CircleCheck, CircleDashed, Ellipsis, type LucideIcon } from "lucide-react";
import { Avatar } from "../../components/avatar";
import { Badge } from "../../components/badge";
import { Button } from "../../components/button";
import { Progress } from "../../components/progress";
import { motionTokens } from "./motion";
import styles from "./page-header.classes";

export type PageHeaderSection = "overview" | "issues" | "updates" | "files";
export type PageHeaderPerson = { name: string; src?: string };
export type PageHeaderPersonMap = Record<string, PageHeaderPerson>;
export type PageHeaderIssue = { id: string; title: string; owner: string; label: string; fresh?: boolean };
export type PageHeaderUpdate = { id: string; author: string; date: string; tone: "success" | "warning"; status: string; body: string; fresh?: boolean };
export type PageHeaderFile = { name: string; kind: string; size: string; owner: string; date: string; icon: LucideIcon };
export type PageHeaderMilestone = { name: string; note: string; state: keyof typeof milestoneIcons };
export type PageHeaderActivity = { who: string; text: string; time: string };
type MenuAction = { key: string; label: string; icon: ReactNode; onSelect: () => void; disabled?: boolean; separatorBefore?: boolean };

export interface PageHeaderProps {
  title?: string;
  description?: string;
  crumbs?: string[];
  statusLabel?: string;
  statusTone?: "success" | "neutral";
  targetLabel?: string;
  leadName?: string;
  /** Link copied by the Copy link action. */
  url?: string;
  people?: PageHeaderPersonMap;
  sections?: { value: PageHeaderSection; label: string }[];
  issues?: PageHeaderIssue[];
  updates?: PageHeaderUpdate[];
  files?: PageHeaderFile[];
  milestones?: PageHeaderMilestone[];
  activity?: PageHeaderActivity[];
  /** Titles cycle through for newly created issues. */
  draftIssues?: string[];
  /** Bodies cycle through for newly shared updates. */
  draftUpdates?: string[];
  /** Completed issues counted alongside the open ones. Defaults to 0. */
  doneAtStart?: number;
  /** Person key assigned to new issues and updates. Defaults to the first person. */
  authorId?: string;
  className?: string;
}

/** The header condenses past CONDENSE_AT and only opens again near the top, so it never flickers at the threshold. */
export const CONDENSE_AT = 16;

export const EXPAND_AT = 4;

/** Secondary actions fold into the overflow menu when the breadcrumbs would get less room than this, and return with a little slack. */
export const LEAD_MIN = 240;

export const LEAD_RETURN = 272;

export const milestoneIcons = { done: CircleCheck, active: CircleDashed, planned: Circle };

export const still: Transition = { duration: 0 };

export const quick: Transition = { duration: motionTokens.duration.fast, ease: [...motionTokens.ease.standard] };

/** Panels slide a few pixels in the direction of the tab that was chosen. */
export const panelSlide: Variants = {
  enter: (direction: number) => ({ opacity: 0, x: direction * 12 }),
  center: { opacity: 1, x: 0, transition: { x: motionTokens.spring.smooth, opacity: { duration: motionTokens.duration.standard, ease: [...motionTokens.ease.enter] } } },
  exit: (direction: number) => ({ opacity: 0, x: direction * -8, transition: { duration: motionTokens.duration.instant, ease: [...motionTokens.ease.standard] } }),
};

/** Rows open and close their own height, so the list closes the gap instead of jumping. */
export function rowMotion(reduce: boolean) {
  return reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: motionTokens.duration.instant } }
    : { initial: { opacity: 0, height: 0 }, animate: { opacity: 1, height: "auto" }, exit: { opacity: 0, height: 0 }, transition: { height: motionTokens.spring.smooth, opacity: { duration: motionTokens.duration.standard, ease: [...motionTokens.ease.standard] } } };
}

/** The overflow button never scales: it anchors the menu. A shared highlight glides between items under the pointer. */
export function OverflowMenu({ actions, reduce }: { actions: MenuAction[]; reduce: boolean }) {
  const [highlight, setHighlight] = useState<{ top: number; height: number; glide: boolean } | null>(null);
  const pointer = useRef(false);
  const clearTimer = useRef(0);
  useEffect(() => () => window.clearTimeout(clearTimer.current), []);
  function onFocus(event: FocusEvent<HTMLDivElement>) {
    const item = event.target instanceof HTMLElement ? event.target.closest<HTMLElement>('[role="menuitem"]') : null;
    window.clearTimeout(clearTimer.current);
    if (!item) { clearTimer.current = window.setTimeout(() => setHighlight(null), pointer.current ? 70 : 0); return; }
    const glide = pointer.current;
    setHighlight(current => ({ top: item.offsetTop, height: item.offsetHeight, glide: glide && current !== null }));
  }
  return <DropdownPrimitive.Root onOpenChange={open => { if (open) { window.clearTimeout(clearTimer.current); setHighlight(null); } }}>
    <DropdownPrimitive.Trigger asChild><Button variant="secondary" size="sm" className={styles.iconButton} aria-label="More actions"><Ellipsis size={17} strokeWidth={1.75} aria-hidden="true" /></Button></DropdownPrimitive.Trigger>
    <DropdownPrimitive.Portal>
      <DropdownPrimitive.Content className={styles.menu} align="end" sideOffset={6} collisionPadding={12} loop onFocus={onFocus} onPointerMoveCapture={() => { pointer.current = true; }} onKeyDownCapture={() => { pointer.current = false; }}>
        <motion.span className={styles.highlight} aria-hidden="true" initial={false} animate={highlight ? { y: highlight.top, height: highlight.height, opacity: 1 } : { opacity: 0 }} transition={{ default: highlight?.glide && !reduce ? motionTokens.spring.snappy : still, opacity: { duration: reduce ? 0 : .08 } }} />
        {actions.map(action => <Fragment key={action.key}>
          {action.separatorBefore && <DropdownPrimitive.Separator className={styles.separator} />}
          <DropdownPrimitive.Item className={styles.item} disabled={action.disabled} onSelect={action.onSelect}>{action.icon}{action.label}</DropdownPrimitive.Item>
        </Fragment>)}
      </DropdownPrimitive.Content>
    </DropdownPrimitive.Portal>
  </DropdownPrimitive.Root>;
}

const UNKNOWN_PERSON: PageHeaderPerson = { name: "Unassigned" };

export function OverviewPanel({ done, open, milestones, activity, people }: { done: number; open: number; milestones: PageHeaderMilestone[]; activity: PageHeaderActivity[]; people: PageHeaderPersonMap }) {
  const total = done + open;
  return <div className={styles.overview}>
    <div className={styles.progress}><Progress value={done} max={total || 1} label={`${done} of ${total} issues done`} showValue /></div>
    <div>
      <h3 className={styles.sectionTitle}>Milestones</h3>
      {milestones.length === 0 ? <p className={styles.note}>No milestones yet.</p> : <ol className={styles.milestones}>{milestones.map(item => {
        const Icon = milestoneIcons[item.state];
        return <li key={item.name} data-state={item.state}><Icon size={16} strokeWidth={1.75} aria-hidden="true" /><span className={styles.milestoneName}>{item.name}</span><span className={styles.note}>{item.note}</span></li>;
      })}</ol>}
    </div>
    <div>
      <h3 className={styles.sectionTitle}>Recent activity</h3>
      {activity.length === 0 ? <p className={styles.note}>No recent activity.</p> : <ul className={styles.activity}>{activity.map(item => {
        const person = people[item.who] ?? UNKNOWN_PERSON;
        return <li key={`${item.who}-${item.text}`}><Avatar name={person.name} src={person.src} size="sm" /><p><strong>{person.name}</strong> {item.text}</p><span className={styles.note}>{item.time}</span></li>;
      })}</ul>}
    </div>
  </div>;
}

export function IssuesPanel({ issues, closing, reduce, people, onComplete, onReset, register }: { issues: PageHeaderIssue[]; closing: string[]; reduce: boolean; people: PageHeaderPersonMap; onComplete: (issue: PageHeaderIssue) => void; onReset: () => void; register: (id: string, node: HTMLButtonElement | null) => void }) {
  const row = rowMotion(reduce);
  return <>
    <ul className={styles.issues} aria-label="Open issues">
      <AnimatePresence initial={false}>
        {issues.map(issue => {
          const isClosing = closing.includes(issue.id);
          const owner = people[issue.owner] ?? UNKNOWN_PERSON;
          return <motion.li key={issue.id} className={styles.issue} data-fresh={issue.fresh || undefined} data-closing={isClosing || undefined} {...row}>
            <div className={styles.issueInner}>
              <button ref={node => register(issue.id, node)} type="button" className={styles.check} aria-label={`Mark ${issue.id} done`} aria-disabled={isClosing || undefined} onClick={() => onComplete(issue)}>
                <AnimatePresence initial={false} mode="popLayout">
                  <motion.span key={isClosing ? "done" : "open"} className={styles.checkGlyph} initial={reduce ? { opacity: 0 } : { opacity: 0, scale: .5 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: reduce ? 1 : .5, transition: quick }} transition={reduce ? still : motionTokens.spring.snappy}>
                    {isClosing ? <CircleCheck size={18} strokeWidth={1.75} aria-hidden="true" /> : <Circle size={18} strokeWidth={1.75} aria-hidden="true" />}
                  </motion.span>
                </AnimatePresence>
              </button>
              <span className={styles.issueText}><span className={styles.issueId}>{issue.id}</span><span className={styles.issueTitle}>{issue.title}</span></span>
              <span className={styles.issueLabel}>{issue.label}</span>
              <Avatar name={owner.name} src={owner.src} size="sm" />
            </div>
          </motion.li>;
        })}
      </AnimatePresence>
    </ul>
    {issues.length === 0 && <motion.div className={styles.empty} initial={{ opacity: 0, y: reduce ? 0 : 6 }} animate={{ opacity: 1, y: 0 }} transition={reduce ? { duration: motionTokens.duration.instant } : motionTokens.spring.smooth}>
      <CircleCheck size={24} strokeWidth={1.75} aria-hidden="true" />
      <p>No open issues</p>
      <span>Everything in this project is done.</span>
      <Button variant="secondary" size="sm" onClick={onReset}>Restore issues</Button>
    </motion.div>}
  </>;
}

export function UpdatesPanel({ updates, reduce, people }: { updates: PageHeaderUpdate[]; reduce: boolean; people: PageHeaderPersonMap }) {
  const row = rowMotion(reduce);
  return <ol className={styles.updates} aria-label="Project updates">
    <AnimatePresence initial={false}>
      {updates.map(update => {
        const author = people[update.author] ?? UNKNOWN_PERSON;
        return <motion.li key={update.id} className={styles.update} data-fresh={update.fresh || undefined} {...row}>
          <article className={styles.updateInner}>
            <Avatar name={author.name} src={author.src} size="md" />
            <div>
              <div className={styles.updateHead}><span className={styles.author}>{author.name}</span><span className={styles.note}>{update.date}</span><Badge size="sm" tone={update.tone} dot>{update.status}</Badge></div>
              <p>{update.body}</p>
            </div>
          </article>
        </motion.li>;
      })}
    </AnimatePresence>
  </ol>;
}

export function FilesPanel({ files, people }: { files: PageHeaderFile[]; people: PageHeaderPersonMap }) {
  return <ul className={styles.files} aria-label="Project files">{files.map(file => {
    const Icon = file.icon;
    const owner = people[file.owner] ?? UNKNOWN_PERSON;
    return <li key={file.name}><Icon size={16} strokeWidth={1.75} aria-hidden="true" /><span className={styles.fileName}><span>{file.name}</span><span className={styles.note}>{file.kind}, {file.size}</span></span><Avatar name={owner.name} src={owner.src} size="sm" /><span className={styles.fileDate}>{file.date}</span></li>;
  })}</ul>;
}
