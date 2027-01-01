import { useState } from "react";
import { ViaMark } from "./brand-marks";
import { cn } from "./cn";
import { CalendarIcon, DollarIcon, MailIcon, NoteIcon, PhoneIcon } from "./glyphs";
import { Orb } from "./primitives";
import type { CrmContact, CrmContactsLabels } from "./types";

function kindIcon(kind: string) {
  switch (kind) {
    case "meeting": return <CalendarIcon size={15} />;
    case "email": return <MailIcon size={15} />;
    case "call": return <PhoneIcon size={15} />;
    case "invoice": return <DollarIcon size={15} />;
    case "deal": return <DollarIcon size={15} />;
    default: return <NoteIcon size={15} />;
  }
}

export function RecordTabs({
  tab, labels: L, contact: c, stages, ownerHue, money, fmtDate, onAddNote, onMoveDeal,
}: {
  tab: "activity" | "deals" | "notes";
  labels: CrmContactsLabels;
  contact: CrmContact;
  stages: string[];
  ownerHue: (name: string) => number | undefined;
  money: (n: number) => string;
  fmtDate: (iso?: string) => string;
  onAddNote: (title: string, body: string) => void;
  onMoveDeal: (dealId: string) => void;
}) {
  const p = { stages, ownerHue, money, fmtDate, onMoveDeal };
  const [noteOpen, setNoteOpen] = useState(false);
  const [noteBody, setNoteBody] = useState("");
  const notes = c.activity.filter((a) => a.kind === "note");
  const open = c.deals.filter((d) => d.stage < stages.length - 1).reduce((s, d) => s + d.amount, 0);
  const won = c.deals.filter((d) => d.stage >= stages.length - 1).reduce((s, d) => s + d.amount, 0);
  const groups: Array<{ label: string; items: typeof c.activity }> = [];
  for (const a of c.activity) {
    const label = a.date ?? "";
    const g = groups.find((x) => x.label === label);
    if (g) g.items.push(a);
    else groups.push({ label, items: [a] });
  }
  const saveNote = () => {
    if (!noteBody.trim()) return;
    const [first, ...rest] = noteBody.trim().split("\n");
    onAddNote(first ?? L.notes, rest.join("\n").trim());
    setNoteBody("");
    setNoteOpen(false);
  };
  return (
    <>
{tab === "activity" && (
  <div className="mt-6">
    {groups.map((g) => (
      <section key={g.label} className="mb-[26px]">
        <h3 className="mb-3 text-[12.5px] text-muted"><bdi dir="auto">{g.label}</bdi></h3>
        <ul className="flex flex-col gap-4">
          {g.items.map((a) => (
            <li key={a.id} className="flex gap-2.5">
              <span className="mt-[1px] shrink-0 text-muted">{kindIcon(a.kind)}</span>
              <div className="min-w-0">
                <p className="text-[13px] font-normal text-[color-mix(in_oklab,var(--foreground)_86%,var(--background))]"><bdi dir="auto">{a.title}</bdi></p>
                {a.body && <p className="mt-0.5 max-w-[304px] text-[13px] leading-[19px] text-secondary"><bdi dir="auto">{a.body}</bdi></p>}
                <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12.5px] text-muted">
                  {a.author && (
                    <span className="flex items-center gap-1.5">
                      <Orb hue={p.ownerHue(a.author)} size={14} name={a.author} />
                      <bdi dir="auto">{a.author}</bdi>
                    </span>
                  )}
                  <bdi dir="auto">{a.at}</bdi>
                  {a.via && (
                    <span className="flex items-center gap-1">
                      <ViaMark via={a.via} />
                      <bdi dir="ltr">{a.via}</bdi>
                    </span>
                  )}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    ))}
  </div>
)}

{tab === "deals" && (
  <div className="mt-4">
    <div className="flex gap-8">
      <div>
        <p className="text-[12.5px] text-muted"><bdi dir="auto">{L.openPipeline}</bdi></p>
        <p className="text-[19px] font-semibold tabular-nums"><bdi dir="ltr">{p.money(open)}</bdi></p>
      </div>
      <div>
        <p className="text-[12.5px] text-muted"><bdi dir="auto">{L.won}</bdi></p>
        <p className="text-[19px] font-semibold tabular-nums"><bdi dir="ltr">{p.money(won)}</bdi></p>
      </div>
    </div>
    <ul className="mt-5 flex flex-col gap-6">
      {c.deals.map((d) => {
        const isWon = d.stage >= p.stages.length - 1;
        return (
          <li key={d.id}>
            <div className="flex items-baseline justify-between gap-3">
              <p className="truncate text-[13.5px] font-medium"><bdi dir="auto">{d.name}</bdi></p>
              <p className="shrink-0 text-[13.5px] font-medium tabular-nums"><bdi dir="ltr">{p.money(d.amount)}</bdi></p>
            </div>
            <div className="mt-2 flex gap-1" role="img" aria-label={p.stages[d.stage]}>
              {p.stages.map((s, i) => (
                <span
                  key={s}
                  className={cn(
                    "h-[3px] flex-1 rounded-full",
                    i <= d.stage ? (isWon ? "bg-[var(--tone-green)]" : "bg-foreground") : "bg-[color-mix(in_oklab,var(--foreground)_14%,transparent)]",
                  )}
                />
              ))}
            </div>
            <div className="mt-2 flex items-center justify-between text-[12.5px] text-muted">
              <span>
                <bdi dir="auto">{p.stages[d.stage]}</bdi>
                {d.closeDate && <> · <bdi dir="auto">{L.closes} {p.fmtDate(d.closeDate)}</bdi></>}
              </span>
              {!isWon && (
                <button
                  type="button"
                  onClick={() => p.onMoveDeal(d.id)}
                  className="rounded-md text-secondary outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)]"
                >
                  <bdi dir="auto">{L.moveTo} {p.stages[d.stage + 1]}</bdi>
                </button>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  </div>
)}

{tab === "notes" && (
  <div className="mt-4">
    {noteOpen ? (
      <div>
        <textarea
          autoFocus
          value={noteBody}
          onChange={(e) => setNoteBody(e.target.value)}
          onKeyDown={(e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === "Enter") saveNote();
          }}
          rows={4}
          placeholder={`${L.writeNoteAbout} ${c.name.split(" ")[0]}`}
          aria-label={`${L.writeNoteAbout} ${c.name.split(" ")[0]}`}
          className="w-full resize-none rounded-[12px] border border-border bg-surface p-3.5 text-[13px] leading-[19px] outline-none placeholder:text-muted"
        />
        <div className="mt-2.5 flex items-center justify-between">
          <span className="flex items-center gap-1 text-[12px] text-muted">
            <kbd className="rounded border border-border px-1">Ctrl</kbd>
            <kbd className="rounded border border-border px-1">Enter</kbd>
            <bdi dir="auto">{L.toSave}</bdi>
          </span>
          <button
            type="button"
            onClick={saveNote}
            disabled={!noteBody.trim()}
            className="h-8 rounded-[10px] bg-foreground px-3.5 text-[13px] text-background outline-none disabled:bg-[color-mix(in_oklab,var(--foreground)_45%,transparent)] focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)]"
          >
            <bdi dir="auto">{L.saveNote}</bdi>
          </button>
        </div>
      </div>
    ) : (
      <button
        type="button"
        onClick={() => setNoteOpen(true)}
        className="flex h-9 w-full items-center rounded-[12px] border border-dashed border-border-strong px-3 text-[13px] text-muted outline-none hover:text-secondary focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)]"
      >
        <bdi dir="auto">{L.newNote}</bdi>
      </button>
    )}
    <ul className="mt-5 flex flex-col gap-5">
      {notes.map((a) => (
        <li key={a.id}>
          <p className="mb-2 text-[12.5px] text-muted"><bdi dir="auto">{a.date}</bdi></p>
          <p className="text-[13px] font-normal text-[color-mix(in_oklab,var(--foreground)_86%,var(--background))]"><bdi dir="auto">{a.title}</bdi></p>
          {a.body && <p className="mt-0.5 max-w-[304px] text-[13px] leading-[19px] text-secondary"><bdi dir="auto">{a.body}</bdi></p>}
          <p className="mt-1.5 flex items-center gap-2 text-[12.5px] text-muted">
            {a.author && (
              <span className="flex items-center gap-1.5">
                <Orb hue={p.ownerHue(a.author)} size={14} name={a.author} />
                <bdi dir="auto">{a.author}</bdi>
              </span>
            )}
            <bdi dir="auto">{a.at}</bdi>
          </p>
        </li>
      ))}
    </ul>
  </div>
)}
    </>
  );
}
