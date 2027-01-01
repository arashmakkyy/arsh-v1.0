import { useState } from "react";
import { FigmaLogo, GitHubLogo } from "./brand-icons";
import { cn } from "./cn";
import { PEOPLE, PROJECTS } from "./data";
import { ProjectGlyph } from "./glyphs";
import type { ProjectBoardLabels } from "./labels";
import type { ActivityEvent, InboxItem } from "./types";
import { FOCUS, Orb, Segmented } from "./ui";

type Filter = "all" | "comment" | "update" | "code";

function EventRow({ actor, verb, target, mark, quote, time, unread, projectId, onOpen }: {
  actor: string; verb: string; target: string; mark?: "github" | "figma";
  quote?: string; time: string; unread?: boolean; projectId?: string;
  onOpen?: () => void;
}) {
  const name = actor === "you" ? "You" : PEOPLE[actor]?.name ?? actor;
  const project = projectId ? PROJECTS.find((p) => p.id === projectId) : undefined;
  return (
    <div className="flex items-start gap-3 py-[10px]">
      <Orb person={actor === "you" ? "emma" : actor} size={22} className="mt-px" />
      <div className="min-w-0 flex-1">
        <p className="text-[13px] leading-[18.2px]">
          <span className={cn("font-medium", unread ? "text-foreground" : "text-foreground/85")}>{name}</span>{" "}
          <span className="text-muted">{verb}</span>{" "}
          {mark === "github" ? <GitHubLogo size={14} className="me-1 inline-block align-[-2px]" /> : null}
          {mark === "figma" ? <FigmaLogo size={14} className="me-1 inline-block align-[-2px]" /> : null}
          {onOpen ? (
            <button type="button" onClick={onOpen}
              className={cn("rounded text-start font-medium text-foreground hover:underline", FOCUS)}>
              {target}
            </button>
          ) : <span className="font-medium text-foreground">{target}</span>}
          {unread ? <span className="sr-only"> Unread</span> : null}
        </p>
        {quote ? (
          <p className="mt-[5px] w-[calc(100%+16px)] rounded-[10px] bg-surface-muted px-3 py-[6px] text-[13px] leading-[18.2px] text-secondary">
            {quote}
          </p>
        ) : null}
      </div>
      {project ? (
        <span className="hidden shrink-0 items-center gap-1.5 pt-0.5 text-xs leading-[16.8px] text-secondary min-[680px]:flex">
          <ProjectGlyph icon={project.icon} tone={project.tone} size={14} />
          {project.name}
        </span>
      ) : null}
      <span className={cn("w-10 shrink-0 pt-0.5 text-end text-xs leading-[16.8px]",
        unread ? "text-foreground" : "text-muted")}>
        <bdi dir="ltr">{time}</bdi>
      </span>
    </div>
  );
}

function Groups({ children }: { children: React.ReactNode }) {
  return <div>{children}</div>;
}

export function ActivityView({ L, events, onOpenTask }: {
  L: ProjectBoardLabels; events: ActivityEvent[]; onOpenTask?: (title: string) => void;
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const shown = events.filter((e) => filter === "all" || e.kind === filter);
  const groups = [...new Set(shown.map((e) => e.group))];
  return (
    <div>
      <div className="flex items-center gap-3">
        <Segmented label={L.activity} value={filter} onChange={setFilter} options={[
          { value: "all", label: L.all }, { value: "comment", label: L.comments },
          { value: "update", label: L.updates }, { value: "code", label: L.codeAndDesign },
        ]} />
        <span className="ms-auto text-[12.5px] leading-[17.5px] text-muted">
          <bdi dir="ltr">{shown.length}</bdi> {shown.length === 1 ? L.event : L.events}
        </span>
      </div>
      <Groups>
        {groups.map((g) => (
          <section key={g} aria-label={g} className="mt-4 first:mt-[18px]">
            <h2 className="text-xs font-medium leading-[16.8px] text-muted">{g}</h2>
            <div>
              {shown.filter((e) => e.group === g).map((e) => (
                <EventRow key={e.id} {...e} onOpen={onOpenTask ? () => onOpenTask(e.target) : undefined} />
              ))}
            </div>
          </section>
        ))}
      </Groups>
    </div>
  );
}

export function InboxView({ items, onOpenTask }: {
  items: InboxItem[]; onOpenTask?: (title: string) => void;
}) {
  const groups = [...new Set(items.map((e) => e.group))];
  return (
    <div>
      {groups.map((g) => (
        <section key={g} aria-label={g} className="mt-6 first:mt-0">
          <h2 className="text-xs font-medium leading-[16.8px] text-muted">{g}</h2>
          <div>
            {items.filter((e) => e.group === g).map((e) => (
              <EventRow key={e.id} actor={e.actor} verb={e.verb} target={e.target}
                mark={e.mark} quote={e.quote} time={e.time} unread={e.unread}
                projectId={e.project}
                onOpen={onOpenTask ? () => onOpenTask(e.target) : undefined} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
