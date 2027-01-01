import { useState } from "react";
import { FigmaLogo, GitHubLogo } from "./brand-icons";
import { cn } from "./cn";
import type { KanbanBoardLabels } from "./labels";
import type { KanbanActivity, KanbanCard, KanbanPerson } from "./types";
import { Glyph, Kbd, Orb } from "./ui";

interface SectionsProps {
  labels: KanbanBoardLabels;
  card: KanbanCard;
  people: KanbanPerson[];
  activity: KanbanActivity[];
  onUpdate: (card: KanbanCard) => void;
  onComment: (text: string) => void;
}

export function DetailsSections(p: SectionsProps) {
  const L = p.labels;
  const c = p.card;
  const [comment, setComment] = useState("");
  const [newSub, setNewSub] = useState<string | null>(null);
  const personOf = (id: string) => p.people.find((x) => x.id === id);
  const subs = c.subIssues ?? [];
  const subsDone = subs.filter((s) => s.done).length;
  const sendComment = () => { if (comment.trim()) { p.onComment(comment.trim()); setComment(""); } };
  return (
    <>
        <div className="mt-[10px] border-t border-border pt-[18px]">
          <div className="flex items-center">
            <h4 className="flex-1 text-[13px] leading-[18px] font-medium text-foreground"><bdi>{L.subIssues}</bdi></h4>
            <span className="text-[13px] leading-[18px] text-muted tabular-nums"><bdi dir="ltr">{subsDone}/{subs.length}</bdi></span>
          </div>
          <div aria-hidden="true" className="mt-[11px] h-[3px] overflow-hidden rounded-full bg-[color-mix(in_oklab,var(--foreground)_10%,transparent)]">
            <div className="h-full rounded-full bg-foreground transition-[width] duration-500"
              style={{ width: `${subs.length ? (subsDone / subs.length) * 100 : 0}%` }} />
          </div>
          <div className="mt-[11px] flex flex-col">
            {subs.map((sub) => (
              <label key={sub.id} className="flex h-8 cursor-pointer items-center gap-2.5 rounded-[8px] px-[2px] transition-colors hover:bg-surface-muted">
                <input type="checkbox" checked={sub.done} className="peer sr-only"
                  onChange={() => p.onUpdate({ ...c, subIssues: subs.map((s) => s.id === sub.id ? { ...s, done: !s.done } : s) })} />
                <span aria-hidden="true" className={cn("grid size-4 shrink-0 place-items-center rounded-[4px] border transition-colors",
                  sub.done ? "border-foreground bg-foreground text-background" : "border-border-strong bg-surface text-transparent")}>
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 13l4 4L19 7" /></svg>
                </span>
                <span className={cn("min-w-0 flex-1 truncate text-[13px] leading-[18px]", sub.done ? "text-[color-mix(in_oklab,var(--foreground)_40%,var(--surface))] line-through decoration-[color-mix(in_oklab,var(--foreground)_22%,transparent)]" : "text-foreground")}>
                  <bdi>{sub.title}</bdi>
                </span>
              </label>
            ))}
            {newSub !== null ? (
              <div className="mt-2.5 flex h-8 items-center gap-2.5 px-[2px]">
                <span aria-hidden="true" className="size-4 shrink-0 rounded-[4px] border border-border-strong" />
                <input autoFocus value={newSub} aria-label={L.addSubIssue}
                  onChange={(e) => setNewSub(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && newSub.trim()) {
                      p.onUpdate({ ...c, subIssues: [...subs, { id: `${c.id.toLowerCase()}-s${subs.length + 1}-${Date.now()}`, title: newSub.trim(), done: false }] });
                      setNewSub(null);
                    }
                    if (e.key === "Escape") setNewSub(null);
                  }}
                  onBlur={() => setNewSub(null)}
                  className="min-w-0 flex-1 bg-transparent text-[13px] leading-[18px] text-foreground outline-none" />
              </div>
            ) : (
              <button type="button" onClick={() => setNewSub("")}
                className="mt-2.5 flex h-8 items-center gap-2 rounded-[8px] px-[2px] text-start text-[13px] leading-[18px] text-secondary transition-colors hover:bg-surface-muted hover:text-foreground">
                <Glyph name="plus" size={16} className="text-secondary" />
                <bdi>{L.addSubIssue}</bdi>
              </button>
            )}
          </div>
        </div>

        {c.links?.length ? (
          <div className="mt-[15px]">
            <h4 className="text-[13px] leading-[18px] font-medium text-foreground"><bdi>{L.links}</bdi></h4>
            <div className="mt-2 flex flex-col gap-2">
              {c.links.map((link, i) => (
                <div key={i} className="flex items-center gap-2.5 rounded-[12px] border border-border bg-surface p-3">
                  {link.kind === "github" ? <GitHubLogo size={18} /> : <FigmaLogo size={18} />}
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-[13px] leading-[18px] text-foreground">
                      <bdi>{link.kind === "github" ? `#${link.id} ${link.title}` : link.title}</bdi>
                    </span>
                    {link.subtitle ? <span className="truncate text-[12px] leading-4 text-muted"><bdi>{link.subtitle}</bdi></span> : null}
                  </span>
                  {link.state ? (
                    <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-[11px] leading-[14px] font-medium",
                      link.state === "open" && "bg-[color-mix(in_oklab,var(--tone-green)_14%,var(--surface))] text-tone-green",
                      link.state === "merged" && "bg-[color-mix(in_oklab,var(--tone-violet)_14%,var(--surface))] text-tone-violet",
                      link.state === "draft" && "bg-surface-muted text-secondary")}>
                      <bdi>{L.linkStates[link.state]}</bdi>
                    </span>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        ) : null}

        <div className="mt-5">
          <h4 className="text-[13px] leading-[18px] font-medium text-foreground"><bdi>{L.activity}</bdi></h4>
          <div className="mt-2 flex flex-col gap-1">
            {p.activity.map((item) => {
              const actor = personOf(item.actor);
              if (item.kind === "event") {
                return (
                  <div key={item.id} className="flex items-center gap-2.5 py-1">
                    {actor ? <Orb name={actor.name} size={20} /> : null}
                    <span className="min-w-0 flex-1 text-[13px] leading-[18px] text-secondary">
                      <span className="font-medium text-foreground"><bdi>{actor?.name}</bdi></span>{" "}
                      <bdi>{item.text} · {item.when}</bdi>
                    </span>
                  </div>
                );
              }
              return (
                <div key={item.id} className="flex gap-2.5 py-1">
                  {actor ? <Orb name={actor.name} size={20} className="mt-2.5" /> : null}
                  <div className="min-w-0 flex-1 rounded-[12px] border border-border bg-surface p-3">
                    <div className="flex items-baseline gap-2">
                      <span className="text-[13px] leading-[18px] font-medium text-foreground"><bdi>{actor?.name}</bdi></span>
                      <span className="text-[12px] leading-4 text-muted"><bdi>{item.when}</bdi></span>
                    </div>
                    <p className="mt-1 text-[13px] leading-[19px] text-secondary"><bdi>{item.text}</bdi></p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-3 rounded-[12px] border border-border bg-surface p-3">
            <textarea value={comment} rows={2} placeholder={L.leaveComment} aria-label={L.leaveComment}
              onChange={(e) => setComment(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); sendComment(); } }}
              className="w-full resize-none bg-transparent text-[13px] leading-[19px] text-foreground outline-none placeholder:text-muted" />
            <div className="mt-1 flex items-center gap-1.5">
              <Kbd>Win</Kbd>
              <span className="sr-only">Windows</span>
              <Kbd>Enter</Kbd>
              <span className="text-[12px] leading-4 text-muted"><bdi>{L.toSend}</bdi></span>
              <button type="button" disabled={!comment.trim()} onClick={sendComment}
                className="ms-auto h-8 rounded-[10px] bg-foreground px-3.5 text-[13px] leading-[18px] text-background transition-opacity disabled:bg-[color-mix(in_oklab,var(--foreground)_45%,var(--surface))]">
                <bdi>{L.comment}</bdi>
              </button>
            </div>
          </div>
        </div>
    </>
  );
}
