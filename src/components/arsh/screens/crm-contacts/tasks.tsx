import { useState } from "react";
import { cn } from "./cn";
import { CheckBox, Orb } from "./primitives";
import type { CrmContact, CrmContactsLabels, CrmTask } from "./types";

export function TasksPage({
  labels, tasks, contacts, today, fmtDate, selectedName, onToggle, onAdd, onOpen,
}: {
  labels: CrmContactsLabels;
  tasks: CrmTask[];
  contacts: CrmContact[];
  today: string;
  fmtDate: (iso?: string) => string;
  selectedName: string;
  onToggle: (id: string) => void;
  onAdd: (title: string) => void;
  onOpen: (id: string) => void;
}) {
  const L = labels;
  const [draft, setDraft] = useState("");
  const byId = new Map(contacts.map((c) => [c.id, c]));
  const groups: Array<{ label: string; items: CrmTask[] }> = [
    { label: L.overdue, items: tasks.filter((t) => !t.done && t.due < today) },
    { label: L.today, items: tasks.filter((t) => !t.done && t.due === today) },
    { label: L.upcoming, items: tasks.filter((t) => !t.done && t.due > today) },
    { label: L.completed, items: tasks.filter((t) => t.done) },
  ];
  const dueLabel = (t: CrmTask) => {
    if (t.done) return L.yesterday;
    if (t.due < today) return `${L.overdue}, ${fmtDate(t.due)}`;
    if (t.due === today) return L.today;
    const diff = Math.round((Date.parse(t.due) - Date.parse(today)) / 86400000);
    if (diff === 1) return L.tomorrow;
    return fmtDate(t.due);
  };
  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-5 pt-4 pb-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div className="flex max-w-[760px] items-center gap-2">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && draft.trim()) {
              onAdd(draft.trim());
              setDraft("");
            }
          }}
          placeholder={`${L.addTaskFor} ${selectedName.split(" ")[0]}, ${L.dueToday}`}
          aria-label={L.addTask}
          className="h-[34px] min-w-0 flex-1 rounded-[8px] border border-border bg-surface px-3 text-[13px] outline-none placeholder:text-muted focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)]"
        />
        <button
          type="button"
          disabled={!draft.trim()}
          onClick={() => {
            onAdd(draft.trim());
            setDraft("");
          }}
          className="h-[34px] shrink-0 rounded-[10px] bg-foreground px-3.5 text-[13px] text-background outline-none disabled:opacity-45 focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)]"
        >
          <bdi dir="auto">{L.addTask}</bdi>
        </button>
      </div>
      <div className="max-w-[760px]">
        {groups.filter((g) => g.items.length > 0).map((g) => (
          <section key={g.label} className="mt-6">
            <h3 className="flex items-baseline gap-1.5 text-[13px] font-normal text-secondary">
              <bdi dir="auto">{g.label}</bdi>
              <span className="text-[12px] font-normal text-muted tabular-nums">{g.items.length}</span>
            </h3>
            <ul className="mt-1">
              {g.items.map((t) => {
                const c = byId.get(t.contactId);
                return (
                  <li key={t.id} className="flex h-[42px] items-center gap-2.5 border-b border-border-subtle">
                    <CheckBox checked={!!t.done} label={t.title} onToggle={() => onToggle(t.id)} />
                    <span className={cn("min-w-0 flex-1 truncate text-[13px]", t.done && "text-muted line-through")}>
                      <bdi dir="auto">{t.title}</bdi>
                    </span>
                    {c && (
                      <button
                        type="button"
                        onClick={() => onOpen(c.id)}
                        className="flex shrink-0 items-center gap-2 rounded-md text-[13px] text-secondary outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)]"
                      >
                        <Orb hue={c.hue} size={16} avatar={c.avatar} name={c.name} />
                        <bdi dir="auto">{c.name}</bdi>
                      </button>
                    )}
                    <span className={cn("w-[110px] shrink-0 text-end text-[12.5px] whitespace-nowrap", !t.done && t.due < today ? "text-[var(--tone-rose)]" : "text-muted")}>
                      <bdi dir="auto">{dueLabel(t)}</bdi>
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
