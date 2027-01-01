import { Copy, Send, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { GitHubLogo, LinkedinLogo } from "./brand-icons";
import { byRoster } from "./data";
import { HoursStrip } from "./hours";
import { ChevronDownGlyph, MessageGlyph, StarGlyph } from "./glyphs";
import type { TeamDirectoryLabels } from "./labels";
import type { DirectoryPerson, TimeOffRequest } from "./types";
import { Orb, StatusLine, TeamIcon } from "./ui";

export interface ProfileProps {
  labels: TeamDirectoryLabels;
  person: DirectoryPerson;
  viewer: DirectoryPerson;
  people: DirectoryPerson[];
  timeOff: TimeOffRequest[];
  pinned: boolean;
  onTogglePin: () => void;
  onPerson: (person: DirectoryPerson) => void;
  onManagerChange: (personId: string, managerId: string) => void;
  onClose?: () => void;
  announce: (message: string) => void;
}

export function ProfilePanel(p: ProfileProps) {
  const L = p.labels;
  const person = p.person;
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const [composing, setComposing] = useState(false);
  const [message, setMessage] = useState("");
  const [managerOpen, setManagerOpen] = useState(false);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const manager = p.people.find((candidate) => candidate.id === person.managerId);
  const reports = p.people.filter((candidate) => candidate.managerId === person.id).sort(byRoster);
  const leave = p.timeOff.find((request) => request.personId === person.id && request.status === "approved");

  useEffect(() => { setCopyState("idle"); setComposing(false); setMessage(""); setManagerOpen(false); }, [person.id]);
  useEffect(() => { if (composing) messageRef.current?.focus(); }, [composing]);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(person.email);
      setCopyState("copied"); p.announce(L.copied);
    } catch {
      setCopyState("failed"); p.announce(L.failed);
    }
    window.setTimeout(() => setCopyState("idle"), 2000);
  };

  const detail = (label: string, value: React.ReactNode) => (
    <div className="flex items-center gap-3 border-b border-border-subtle py-2.5 last:border-b-0">
      <span className="w-[104px] shrink-0 text-[13px] leading-[18.2px] text-muted">{label}</span>
      <span className="flex min-w-0 flex-1 items-center gap-2 whitespace-nowrap text-[13px] leading-[18.2px] text-foreground">{value}</span>
    </div>
  );

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto px-[21px] pb-6 pt-[23px] max-[899px]:px-5">
        <header className="relative pe-8">
          <div className="flex items-center gap-3">
            <Orb person={person} size={48} />
            <div className="min-w-0">
              <h2 className="truncate text-[15px] font-semibold leading-[21px] text-foreground">
                <bdi dir="auto">{person.name}</bdi>
              </h2>
              <p className="truncate text-[12px] leading-[16.8px] text-secondary">
                <bdi dir="auto">{person.role}{person.pronouns ? `, ${person.pronouns}` : ""}</bdi>
              </p>
            </div>
          </div>
          {p.onClose ? (
            <button type="button" aria-label={L.closeProfile} onClick={p.onClose}
              className="absolute end-0 top-0 grid size-8 place-items-center rounded-[12px] text-secondary hover:bg-[color-mix(in_oklab,var(--foreground)_5%,transparent)] hover:text-foreground">
              <X size={16} strokeWidth={1.6} />
            </button>
          ) : null}
        </header>

        <StatusLine person={person} profile className="mt-3.5 text-[13px] leading-[18.2px]" />

        <div className="mt-3 flex gap-1.5">
          <button type="button" aria-expanded={composing} onClick={() => setComposing(!composing)}
            className="flex h-8 flex-1 items-center justify-center gap-2 rounded-[12px] bg-foreground px-3 text-[13px] leading-[18.2px] text-background transition-transform active:scale-[0.97]">
            <MessageGlyph size={16} />{L.message}
          </button>
          <button type="button" onClick={copyEmail}
            className="flex h-8 items-center gap-2 rounded-[8px] border border-border bg-surface px-3 text-[13px] leading-[18.2px] text-foreground transition-colors hover:bg-[color-mix(in_oklab,var(--foreground)_3%,var(--surface))]">
            <Copy size={16} strokeWidth={1.75} />
            {copyState === "copied" ? L.copied : copyState === "failed" ? L.failed : L.copyEmail}
          </button>
          <button type="button" aria-pressed={p.pinned}
            aria-label={p.pinned ? L.removeFavorite(person.name) : L.addFavorite(person.name)}
            title={L.favorite} onClick={p.onTogglePin}
            className="grid size-8 shrink-0 place-items-center rounded-[12px] border border-border bg-surface text-foreground transition-colors hover:bg-[color-mix(in_oklab,var(--foreground)_3%,var(--surface))]">
            <StarGlyph size={16} filled={p.pinned} className={p.pinned ? "" : "text-secondary"} />
          </button>
        </div>

        {composing ? (
          <div className="mt-3 rounded-[12px] border border-border bg-surface p-2 shadow-resting">
            <textarea ref={messageRef} value={message} rows={3} aria-label={L.message}
              placeholder={`${L.message} ${person.name.split(" ")[0]}…`}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full resize-none bg-transparent px-1.5 py-1 text-[13px] leading-[18.2px] text-foreground outline-none placeholder:text-muted" />
            <div className="flex items-center justify-between px-1.5 pb-0.5">
              <span className="text-[12px] leading-[16.8px] text-muted">Simulated message</span>
              <button type="button" disabled={!message.trim()}
                onClick={() => { p.announce(`${L.message} sent to ${person.name} (simulated)`); setMessage(""); setComposing(false); }}
                className="flex h-7 items-center gap-1.5 rounded-[9px] bg-foreground px-2.5 text-[12px] leading-[16.8px] text-background disabled:opacity-40">
                <Send size={13} strokeWidth={1.8} />Send
              </button>
            </div>
          </div>
        ) : null}

        <p className="mt-4 text-[13px] leading-[19.5px] text-secondary"><bdi dir="auto">{person.bio}</bdi></p>

        <div className="mt-4">
          <HoursStrip person={person} viewer={p.viewer} labels={L} />
        </div>

        <div className="mt-3">
          {detail(L.team, <><TeamIcon team={person.team} size={16} /><bdi dir="auto">{person.team}</bdi></>)}
          {detail(L.reportsTo, manager ? (
            <span className="relative">
              <button type="button" aria-haspopup="listbox" aria-expanded={managerOpen}
                aria-label={`Who ${person.name.split(" ")[0]} reports to`}
                onClick={() => setManagerOpen(!managerOpen)}
                className="-ms-1.5 flex h-8 items-center gap-2 rounded-[8px] px-1.5 text-[13px] leading-[18.2px] text-foreground hover:bg-[color-mix(in_oklab,var(--foreground)_4%,transparent)]">
                <Orb person={manager} size={20} />
                <bdi dir="auto">{manager.name}</bdi>
                <ChevronDownGlyph size={16} className="text-muted" />
              </button>
              {managerOpen ? (
                <span role="listbox" aria-label={L.reportsTo}
                  className="absolute start-0 top-[calc(100%+6px)] z-50 block max-h-[264px] w-[220px] overflow-y-auto rounded-[14px] border border-border bg-surface-raised p-1.5 shadow-floating">
                  {p.people.filter((candidate) => candidate.id !== person.id).map((candidate) => (
                    <button key={candidate.id} type="button" role="option" aria-selected={candidate.id === manager.id}
                      onClick={() => { setManagerOpen(false); p.onManagerChange(person.id, candidate.id); }}
                      className="flex h-9 w-full items-center gap-2.5 rounded-[8px] px-2.5 text-start text-[13px] leading-[18.2px] text-foreground hover:bg-[color-mix(in_oklab,var(--foreground)_5%,transparent)]">
                      <Orb person={candidate} size={20} />
                      <span className="min-w-0 flex-1 truncate"><bdi dir="auto">{candidate.name}</bdi></span>
                    </button>
                  ))}
                </span>
              ) : null}
            </span>
          ) : <span className="text-secondary">{L.noOneTop}</span>)}
          {detail(L.office, <bdi dir="auto">{person.officeDetail ?? person.office}</bdi>)}
          {detail(L.email, <bdi dir="ltr">{person.email}</bdi>)}
          {detail(L.phone, person.phone
            ? <bdi dir="ltr">{person.phone}</bdi>
            : <span className="text-muted">{L.notAdded}</span>)}
          {detail(L.started, <>
            <bdi dir="ltr">{person.started}</bdi>
            <span className="text-muted"><bdi dir="auto">{person.tenure}</bdi></span>
          </>)}
          {leave ? detail(L.timeOff, <>
            <bdi dir="auto">{leave.kind}</bdi>
            <span className="text-muted"><bdi dir="ltr">{leave.range}</bdi></span>
          </>) : null}
        </div>

        {reports.length ? (
          <div className="mt-4">
            <h3 className="text-[13px] font-medium leading-[18.2px] text-foreground">
              {L.directReports} <span className="font-normal text-muted">{reports.length}</span>
            </h3>
            <div className="mt-1.5 -mx-1.5 flex flex-col">
              {reports.map((report) => (
                <button key={report.id} type="button" onClick={() => p.onPerson(report)}
                  className="flex h-[34px] items-center gap-2.5 rounded-[8px] px-1.5 text-start hover:bg-[color-mix(in_oklab,var(--foreground)_4%,transparent)]">
                  <Orb person={report} size={24} />
                  <span className="text-[13px] leading-[18.2px] text-foreground">
                    <bdi dir="auto">{report.name}</bdi>
                  </span>
                  <span className="truncate text-[12px] leading-[16.8px] text-muted">
                    <bdi dir="auto">{report.role}</bdi>
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {person.skills.length ? (
          <div className="mt-4">
            <h3 className="text-[13px] font-medium leading-[18.2px] text-foreground">{L.askAbout}</h3>
            <div className="mt-1.5 flex flex-wrap gap-x-2 gap-y-1.5 text-[13px] leading-[18.2px] text-secondary">
              {person.skills.map((skill) => (
                <span key={skill}><bdi dir="auto">{skill}</bdi></span>
              ))}
            </div>
          </div>
        ) : null}

        {person.github || person.linkedin ? (
          <div className="mt-4">
            <h3 className="text-[13px] font-medium leading-[18.2px] text-foreground">{L.profiles}</h3>
            <div className="mt-1.5 flex flex-col">
              {person.github ? (
                <span className="flex h-[30px] items-center gap-2.5 text-[13px] leading-[18.2px] text-secondary">
                  <GitHubLogo size={16} className="shrink-0 text-foreground" />
                  <bdi dir="ltr">{person.github}</bdi>
                </span>
              ) : null}
              {person.linkedin ? (
                <span className="flex h-[30px] items-center gap-2.5 text-[13px] leading-[18.2px] text-secondary">
                  <span className="block size-4 shrink-0 overflow-hidden"><LinkedinLogo size={16} className="h-4 w-auto max-w-none" /></span>
                  <bdi dir="ltr">{person.linkedin}</bdi>
                </span>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
