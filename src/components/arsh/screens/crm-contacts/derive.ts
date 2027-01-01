import type { CompanyRow, DealRow } from "./pages";
import type { CrmContact, CrmTask } from "./types";

export const DAY = 86400000;

export function openPipelineOf(c: CrmContact, stageCount: number): number {
  return c.deals.filter((d) => d.stage < stageCount - 1).reduce((s, d) => s + d.amount, 0);
}

export function wonOf(c: CrmContact, stageCount: number): number {
  return c.deals.filter((d) => d.stage >= stageCount - 1).reduce((s, d) => s + d.amount, 0);
}

export function isColdOf(c: CrmContact, today: string): boolean {
  return !!c.lastContactAt && (Date.parse(today) - Date.parse(c.lastContactAt)) / DAY >= 14;
}

export function companyRowsOf(contacts: CrmContact[], stageCount: number): CompanyRow[] {
  const map = new Map<string, CompanyRow>();
  for (const c of contacts) {
    const open = openPipelineOf(c, stageCount);
    const won = wonOf(c, stageCount);
    const prev = map.get(c.company);
    if (prev) {
      prev.open += open;
      prev.won += won;
    } else map.set(c.company, { company: c.company, contact: c, open, won });
  }
  return [...map.values()].sort((a, b) => b.open - a.open);
}

export function dealRowsOf(contacts: CrmContact[]): DealRow[] {
  return contacts
    .flatMap((c) =>
      c.deals.map((d) => ({
        dealId: d.id, name: d.name, amount: d.amount, stage: d.stage, closeDate: d.closeDate, contact: c,
      })),
    )
    .sort((a, b) => (a.closeDate ?? "").localeCompare(b.closeDate ?? ""));
}

export interface FollowUp {
  task: CrmTask;
  name: string;
  hue?: number;
  overdue: boolean;
  dueLabel: string;
}

export function followUpsOf(
  tasks: CrmTask[], contacts: CrmContact[], today: string,
  labels: { today: string; tomorrow: string }, fmtDate: (iso?: string) => string,
): FollowUp[] {
  return tasks
    .filter((t) => !t.done)
    .sort((a, b) => a.due.localeCompare(b.due))
    .slice(0, 4)
    .map((task) => {
      const c = contacts.find((x) => x.id === task.contactId);
      const diff = Math.round((Date.parse(task.due) - Date.parse(today)) / DAY);
      return {
        task,
        name: c?.name ?? "",
        hue: c?.hue,
        overdue: diff < 0,
        dueLabel: diff < 0 ? `${-diff}d overdue` : diff === 0 ? labels.today : diff === 1 ? labels.tomorrow : fmtDate(task.due),
      };
    });
}
