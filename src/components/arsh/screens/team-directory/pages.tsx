import { Check, X } from "lucide-react";
import { useState } from "react";
import { cn } from "./cn";
import { TEAMS, byRoster } from "./data";
import { OrgGlyph } from "./glyphs";
import type { TeamDirectoryLabels } from "./labels";
import type { DirectoryPerson, TimeOffRequest } from "./types";
import { Orb, TeamIcon } from "./ui";

function OrgCard({ person, reports, selected, onSelect, onDropPerson, root }: {
  person: DirectoryPerson; reports?: number; selected: boolean;
  onSelect: () => void; onDropPerson?: (id: string) => void; root?: boolean;
}) {
  const [over, setOver] = useState(false);
  return (
    <button type="button" draggable={!root} onClick={onSelect}
      onDragStart={(e) => e.dataTransfer.setData("text/plain", person.id)}
      onDragOver={(e) => { if (onDropPerson) { e.preventDefault(); setOver(true); } }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); onDropPerson?.(e.dataTransfer.getData("text/plain")); }}
      className={cn("flex w-full items-center gap-2.5 rounded-[11px] border border-border bg-surface text-start shadow-resting transition-colors hover:bg-[color-mix(in_oklab,var(--foreground)_2%,var(--surface))]",
        root ? "h-14 py-[9px] ps-2.5 pe-3.5" : "h-[52px] py-[7px] ps-2 pe-2.5",
        selected && "bg-[color-mix(in_oklab,var(--foreground)_5%,var(--surface))]",
        over && "border-foreground")}>
      <Orb person={person} size={root ? 36 : 32} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[13px] font-medium leading-[18.2px] text-foreground">
          <bdi dir="auto">{person.name}</bdi>
        </span>
        <span className="block truncate text-[12px] leading-[16.8px] text-secondary">
          <bdi dir="auto">{person.role}</bdi>
        </span>
      </span>
      {reports != null ? (
        <span className="flex items-center gap-1 text-[12px] leading-[16.8px] text-muted">
          <OrgGlyph size={14} />{reports}
        </span>
      ) : null}
    </button>
  );
}

export function OrgPage({ labels: L, people, selectedId, profileOpen, onPerson, onManagerChange }: {
  labels: TeamDirectoryLabels; people: DirectoryPerson[]; selectedId: string | null;
  profileOpen: boolean; onPerson: (person: DirectoryPerson) => void;
  onManagerChange: (personId: string, managerId: string) => void;
}) {
  const root = people.find((person) => person.managerId === null) ?? people[0]!;
  const leads = TEAMS.map((team) => people.find((person) => person.team === team && person.managerId === root.id));
  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-7 pb-7 pt-6 max-[899px]:px-4">
      <div className="mx-auto w-[260px] max-w-full">
        <OrgCard person={root} root selected={profileOpen && selectedId === root.id}
          onSelect={() => onPerson(root)}
          onDropPerson={(id) => id && id !== root.id && onManagerChange(id, root.id)} />
      </div>
      <div aria-hidden="true" className="relative mx-auto h-[38.6px] max-w-full">
        <span className="absolute start-1/2 top-0 h-5 w-px bg-[color-mix(in_oklab,var(--foreground)_14%,transparent)]" />
        <span className="absolute start-[12.5%] end-[12.5%] top-5 h-px bg-[color-mix(in_oklab,var(--foreground)_14%,transparent)] max-[759px]:hidden" />
        {[12.5, 37.5, 62.5, 87.5].map((left) => (
          <span key={left} className="absolute top-5 h-[18.6px] w-px bg-[color-mix(in_oklab,var(--foreground)_14%,transparent)] max-[759px]:hidden"
            style={{ insetInlineStart: `calc(${left}% - 0.5px)` }} />
        ))}
      </div>
      <div className="grid grid-cols-4 gap-3 max-[759px]:grid-cols-2">
        {TEAMS.map((team, i) => {
          const lead = leads[i];
          if (!lead) return <div key={team} />;
          const reports = people.filter((person) => person.managerId === lead.id).sort(byRoster);
          return (
            <div key={team} className="min-w-0">
              <div className="flex items-center justify-center gap-2 pb-2.5 text-[13px] leading-[18.2px] text-secondary">
                <TeamIcon team={team} size={16} /><bdi dir="auto">{team}</bdi>
              </div>
              <OrgCard person={lead} reports={reports.length}
                selected={profileOpen && selectedId === lead.id}
                onSelect={() => onPerson(lead)}
                onDropPerson={(id) => id && id !== lead.id && onManagerChange(id, lead.id)} />
              <div className="relative ms-[9px] mt-1.5 flex flex-col gap-1.5 border-s border-[color-mix(in_oklab,var(--foreground)_14%,transparent)] ps-[9px]">
                {reports.map((person) => (
                  <div key={person.id} className="relative">
                    <span aria-hidden="true" className="absolute -start-[9px] top-1/2 h-px w-[9px] bg-[color-mix(in_oklab,var(--foreground)_14%,transparent)]" />
                    <OrgCard person={person} selected={profileOpen && selectedId === person.id}
                      onSelect={() => onPerson(person)} />
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <p className="mt-6 text-center text-[12px] leading-[16.8px] text-muted">{L.orgHint}</p>
    </div>
  );
}

const BAR_TONES: Record<string, string> = {
  sky: "bg-[color-mix(in_oklab,var(--tone-sky)_16%,var(--surface))] text-[color-mix(in_oklab,var(--tone-sky)_75%,var(--foreground))]",
  orchid: "bg-[color-mix(in_oklab,var(--tone-orchid)_16%,var(--surface))] text-[color-mix(in_oklab,var(--tone-orchid)_75%,var(--foreground))]",
  pending: "border border-dashed border-[color-mix(in_oklab,var(--tone-sky)_55%,transparent)] text-[color-mix(in_oklab,var(--tone-sky)_80%,var(--foreground))]",
};

export function TimeOffPage({ labels: L, people, requests, onPerson, onDecision }: {
  labels: TeamDirectoryLabels; people: DirectoryPerson[]; requests: TimeOffRequest[];
  onPerson: (person: DirectoryPerson) => void;
  onDecision: (request: TimeOffRequest, decision: "approve" | "decline") => void;
}) {
  const personOf = (id: string) => people.find((person) => person.id === id)!;
  const pending = requests.filter((request) => request.status === "pending");
  const approved = requests.filter((request) => request.status === "approved");
  const calendar = requests.filter((request) => request.bar);
  const order = ["olivia-bennett", "ryan-sullivan", "emma-collins", "daniel-kim"];
  calendar.sort((a, b) => order.indexOf(a.personId) - order.indexOf(b.personId));

  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-7 pb-7 pt-6 max-[899px]:px-4">
      <h2 className="text-[13px] font-medium leading-[18.2px] text-foreground">
        {L.waitingForYou} <span className="font-normal text-muted">{pending.length}</span>
      </h2>
      <div className="mt-3 flex flex-col gap-2">
        {pending.map((request) => {
          const person = personOf(request.personId);
          return (
            <div key={request.id} className="flex items-center gap-3 rounded-[12px] border border-border bg-surface p-2 shadow-resting max-[599px]:flex-wrap">
              <button type="button" onClick={() => onPerson(person)}
                className="flex min-w-0 items-center gap-3 rounded-[8px] p-1 text-start hover:bg-[color-mix(in_oklab,var(--foreground)_3%,transparent)]">
                <Orb person={person} size={36} />
                <span className="min-w-0">
                  <span className="block truncate text-[13px] font-medium leading-[18.2px] text-foreground">
                    <bdi dir="auto">{person.name}</bdi>
                  </span>
                  <span className="block truncate text-[12px] leading-[16.8px] text-secondary">
                    <bdi dir="ltr">{`${request.kind}, ${request.range}, ${request.days}`}</bdi>
                  </span>
                  {request.note ? (
                    <span className="block truncate text-[12px] leading-[16.8px] text-secondary">
                      <bdi dir="auto">{request.note}</bdi>
                    </span>
                  ) : null}
                </span>
              </button>
              <span className="flex-1" />
              <span className="ms-auto flex shrink-0 gap-1.5">
                <button type="button" onClick={() => onDecision(request, "decline")}
                  className="flex h-8 items-center gap-1.5 rounded-[12px] border border-border bg-surface px-3 text-[13px] leading-[18.2px] text-foreground transition-transform hover:bg-[color-mix(in_oklab,var(--foreground)_3%,var(--surface))] active:scale-[0.97]">
                  <X size={14} strokeWidth={1.8} />{L.decline}
                </button>
                <button type="button" onClick={() => onDecision(request, "approve")}
                  className="flex h-8 items-center gap-1.5 rounded-[12px] bg-foreground px-3 text-[13px] leading-[18.2px] text-background transition-transform active:scale-[0.97]">
                  <Check size={14} strokeWidth={1.8} />{L.approve}
                </button>
              </span>
            </div>
          );
        })}
      </div>

      <h2 className="mt-8 text-[13px] font-medium leading-[18.2px] text-foreground">{L.nextFourWeeks}</h2>
      <div className="relative mt-3 overflow-hidden rounded-[12px] border border-border bg-surface py-3 shadow-resting">
        <div aria-hidden="true" className="absolute inset-y-0 start-[171px] end-0 max-[599px]:start-[130px]">
          {[0, 1, 2, 3].map((week) => (
            <span key={week} className="absolute inset-y-0 bg-[color-mix(in_oklab,var(--foreground)_3%,transparent)]"
              style={{ insetInlineStart: `${((week * 7 + 5) / 28) * 100}%`, width: `${(2 / 28) * 100}%` }} />
          ))}
          <span className="absolute inset-y-0 w-px bg-[color-mix(in_oklab,var(--foreground)_38%,transparent)]" style={{ insetInlineStart: `${(3.02 / 28) * 100}%` }} />
        </div>
        <div className="relative ms-[171px] grid grid-cols-4 text-[12px] leading-[16.8px] text-muted max-[599px]:ms-[130px]">
          {["Nov 9", "Nov 16", "Nov 23", "Nov 30"].map((week) => (
            <span key={week} className="ps-2"><bdi dir="ltr">{week}</bdi></span>
          ))}
        </div>
        <div className="relative mt-2 flex flex-col">
          {calendar.map((request) => {
            const person = personOf(request.personId);
            const bar = request.bar!;
            return (
              <div key={request.id} className="flex h-[38px] items-center">
                <button type="button" onClick={() => onPerson(person)}
                  className="flex h-[30px] w-[171px] shrink-0 items-center gap-2 rounded-[8px] ps-1.5 pe-2 text-start hover:bg-[color-mix(in_oklab,var(--foreground)_3%,transparent)] max-[599px]:w-[130px]">
                  <Orb person={person} size={22} />
                  <span className="min-w-0 flex-1 truncate text-[13px] leading-[18.2px] text-foreground">
                    <bdi dir="auto">{person.name}</bdi>
                  </span>
                </button>
                <span className="relative h-full min-w-0 flex-1">
                  <span className={cn("absolute top-1/2 flex h-6 -translate-y-1/2 items-center overflow-hidden whitespace-nowrap rounded-[7px] px-2 text-[12px] leading-[16.8px]", bar.length <= 1 && "justify-center px-0", BAR_TONES[bar.tone])}
                    style={{ insetInlineStart: `${(bar.start / 28) * 100}%`, width: `${(bar.length / 28) * 100}%` }}>
                    <bdi dir="ltr" className="truncate">{bar.length <= 1 ? `${bar.label[0]}.` : bar.label}</bdi>
                  </span>
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <h2 className="mt-8 text-[13px] font-medium leading-[18.2px] text-foreground">
        {L.approved} <span className="font-normal text-muted">{approved.length}</span>
      </h2>
      <div className="mt-3 overflow-hidden rounded-[12px] border border-border bg-surface shadow-resting">
        {approved.map((request) => {
          const person = personOf(request.personId);
          return (
            <button key={request.id} type="button" onClick={() => onPerson(person)}
              className="flex h-[52px] w-full items-center gap-3 border-b border-border-subtle ps-3 pe-3.5 text-start transition-colors last:border-b-0 hover:bg-[color-mix(in_oklab,var(--foreground)_2%,transparent)]">
              <Orb person={person} size={28} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] leading-[18.2px] text-foreground">
                  <bdi dir="auto">{person.name}</bdi>
                </span>
                <span className="block truncate text-[12px] leading-[16.8px] text-muted">
                  <bdi dir="auto">{request.kind}</bdi>
                </span>
              </span>
              {request.outNow ? (
                <span className="text-[13px] leading-[18.2px] text-secondary">{L.outNow}</span>
              ) : null}
              <span className="text-end text-[13px] leading-[18.2px] text-secondary max-[599px]:hidden">
                <bdi dir="ltr">{request.range}</bdi>
              </span>
              <span className="min-w-[44px] text-end text-[13px] leading-[18.2px] text-muted">
                <bdi dir="ltr">{request.days}</bdi>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
