import { questionKey } from "./rows";
import type { ActionState, CommandRow, RowGroup } from "./rows";
import type { SearchMatch } from "./search";
import type { AskState } from "./use-answer";
import type { AiCommandItem, AiCommandLabels } from "./types";

function groupSearchRows(entries: SearchMatch[], labels: AiCommandLabels): RowGroup[] {
  const groups = new Map<string, CommandRow[]>();
  for (const { item } of entries) {
    const group = item.group ?? labels.actions;
    const row: CommandRow = {
      key: `item:${item.id}`,
      kind: "item",
      label: item.label,
      meta: item.meta,
      icon: item.icon,
      shortcut: item.shortcut,
      item,
    };
    const list = groups.get(group);
    if (list) list.push(row);
    else groups.set(group, [row]);
  }
  return [...groups.entries()].map(([label, rows]) => ({ id: `group-${label}`, label, rows }));
}

function questionRows(questions: string[]): CommandRow[] {
  return questions.map((question) => ({
    key: questionKey(question),
    kind: "question",
    label: question,
    question,
  }));
}

function askRow(label: string, question: string, shortcut: string): CommandRow {
  return { key: "ask", kind: "ask", label, question, shortcut };
}

export interface RowGroupsInput {
  isAsk: boolean;
  showAnswer: boolean;
  ask: AskState;
  trimmed: string;
  matches: SearchMatch[];
  items: AiCommandItem[];
  questions: string[];
  actionStates: Record<string, { state: ActionState }>;
  labels: AiCommandLabels;
}

/** Turns the current mode, query and answer state into grouped listbox rows. */
export function buildRowGroups({
  isAsk,
  showAnswer,
  ask,
  trimmed,
  matches,
  items,
  questions,
  actionStates,
  labels,
}: RowGroupsInput): RowGroup[] {
  if (showAnswer) {
    if (ask.phase === "error") {
      return [{ id: "retry", rows: [{ key: "retry", kind: "retry", label: labels.retry }] }];
    }
    if (ask.phase !== "done" || ask.actions.length === 0) return [];
    return [{
      id: "actions",
      label: labels.nextSteps,
      rows: ask.actions.map((action) => ({
        key: `action:${action.id}`,
        kind: "action",
        label: action.label,
        meta: action.meta,
        mark: action.mark,
        action,
        actionState: actionStates[action.id]?.state ?? "idle",
      })),
    }];
  }
  if (isAsk) {
    if (!trimmed) {
      return questions.length
        ? [{ id: "questions", label: labels.suggestedQuestions, rows: questionRows(questions) }]
        : [];
    }
    const groups: RowGroup[] = [{
      id: "ask",
      rows: [askRow(labels.askAbout(trimmed), trimmed, "enter")],
    }];
    if (questions.length) {
      groups.push({ id: "questions", label: labels.suggestedQuestions, rows: questionRows(questions) });
    }
    return groups;
  }
  if (!trimmed) {
    const pool = items.filter((item) => !item.searchOnly).map((item) => ({ item, score: 0, ranges: [] }));
    return groupSearchRows(pool, labels);
  }
  const groups = groupSearchRows(matches, labels);
  groups.push({
    id: "ask-fallback",
    label: labels.askAi,
    rows: [askRow(labels.askAbout(trimmed), trimmed, "tab")],
  });
  return groups;
}

/** Identity of the current list. When it changes, the highlight jumps instead of gliding. */
export function buildListKey(
  state: { showAnswer: boolean; isAsk: boolean; trimmed: string; phase: string },
  rows: CommandRow[],
): string {
  const kind = state.showAnswer
    ? `answer-${state.phase}`
    : state.isAsk
      ? `ask-${state.trimmed}`
      : state.trimmed
        ? `search-query-${state.trimmed}`
        : "search-idle";
  return `${kind}:${rows.map((row) => row.key).join("|")}`;
}
