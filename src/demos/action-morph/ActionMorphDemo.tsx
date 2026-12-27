import { useState } from "react";
import type { CSSProperties } from "react";
import { BellRing, Check, CheckSquare, StickyNote } from "lucide-react";
import { ActionMorph } from "../../components/arsh/components/action-morph";
import type {
  ActionMorphAction,
  ActionMorphCorner,
  ActionMorphSubmission,
} from "../../components/arsh/components/action-morph";

type ItemKind = "task" | "reminder" | "note";

interface DemoItem {
  id: string;
  kind: ItemKind;
  text: string;
  meta?: string;
  done?: boolean;
}

const ACTIONS: ActionMorphAction[] = [
  {
    id: "task",
    label: "New task",
    description: "Add to your list",
    icon: <CheckSquare strokeWidth={1.75} />,
    shortcut: "t",
    composer: {
      title: "New task",
      placeholder: "What needs doing?",
      choices: { label: "Due", options: ["Today", "Tomorrow", "Next week"] },
      submitLabel: "Add",
      successLabel: "Task added",
    },
  },
  {
    id: "note",
    label: "New note",
    description: "Capture an idea",
    icon: <StickyNote strokeWidth={1.75} />,
    shortcut: "n",
    composer: {
      title: "New note",
      placeholder: "Write a note",
      multiline: true,
      submitLabel: "Save",
      successLabel: "Note saved",
    },
  },
  {
    id: "reminder",
    label: "New reminder",
    description: "Set a gentle nudge",
    icon: <BellRing strokeWidth={1.75} />,
    shortcut: "r",
    composer: {
      title: "New reminder",
      placeholder: "What should we remind you about?",
      choices: { label: "When", options: ["Later today", "Tomorrow", "Next week"] },
      submitLabel: "Set",
      successLabel: "Reminder set",
    },
  },
];

const INITIAL_ITEMS: DemoItem[] = [
  { id: "review", kind: "task", text: "Review Emma’s onboarding flow", meta: "Today" },
  { id: "call", kind: "reminder", text: "Call Andre about the Q3 budget", meta: "4:30 PM" },
  {
    id: "launch",
    kind: "task",
    text: "Send launch notes to Diane",
    meta: "Tomorrow",
    done: true,
  },
  { id: "pricing", kind: "note", text: "Pricing page: lead with the free tier" },
];

function Segmented({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: Array<{ value: string; label: string }>;
  onChange: (value: string) => void;
}) {
  return (
    <div role="group" aria-label={label} className="inline-flex rounded-pill bg-surface-muted p-0.5">
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={[
              "cursor-pointer rounded-pill px-3 py-1.5 text-xs font-medium outline-none transition-colors duration-150",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-outline)]",
              active
                ? "bg-surface-raised text-foreground shadow-resting"
                : "text-secondary hover:text-foreground",
            ].join(" ")}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export function ActionMorphDemo() {
  const [items, setItems] = useState<DemoItem[]>(INITIAL_ITEMS);
  const [saveFails, setSaveFails] = useState(false);
  const [corner, setCorner] = useState<ActionMorphCorner>("end");
  const openTasks = items.filter((item) => item.kind === "task" && !item.done).length;

  const toggleTask = (id: string) => {
    setItems((previous) =>
      previous.map((item) => (item.id === id ? { ...item, done: !item.done } : item)),
    );
  };

  const handleSubmit = async ({ action, text, choice }: ActionMorphSubmission) => {
    await new Promise((resolve) => window.setTimeout(resolve, 650));
    if (saveFails) throw new Error("Demo save failure");
    const kind: ItemKind =
      action.id === "note" ? "note" : action.id === "reminder" ? "reminder" : "task";
    setItems((previous) => [
      ...previous,
      {
        id: `${action.id}-${Date.now()}`,
        kind,
        text,
        meta: kind === "note" ? undefined : choice,
      },
    ]);
  };

  const cornerStyle = { "--action-morph-max-width": "calc(100cqi - 2rem)" } as CSSProperties;

  return (
    <div className="flex h-full w-full items-start justify-center overflow-auto p-6 font-sans text-foreground">
      <div className="grid w-full max-w-[560px] justify-items-center gap-4">
        <section
          aria-label="Today’s capture stage"
          style={{ containerType: "inline-size" }}
          className="relative flex h-[352px] w-full min-w-0 flex-col rounded-surface border border-border bg-surface"
        >
          <header className="flex items-baseline justify-between gap-3 px-5 pb-3 pt-5">
            <h3 className="font-sans text-[15px] font-medium leading-5 tracking-display text-foreground">
              Today
            </h3>
            <p className="text-sm text-muted" aria-live="polite">
              <span className="tabular-nums">{openTasks}</span> open{" "}
              {openTasks === 1 ? "task" : "tasks"}
            </p>
          </header>

          <ul className="m-0 grid min-h-0 flex-1 list-none grid-cols-[minmax(0,1fr)] content-start overflow-y-auto overscroll-contain rounded-b-[calc(var(--radius-surface)-1px)] px-3 pb-24 [scrollbar-width:thin]">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex min-h-12 items-center gap-3 border-b border-border-subtle bg-surface px-3"
              >
                {item.kind === "task" ? (
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={Boolean(item.done)}
                    aria-label={
                      item.done
                        ? `Mark “${item.text}” not done`
                        : `Mark “${item.text}” done`
                    }
                    onClick={() => toggleTask(item.id)}
                    className={[
                      "grid size-5 flex-none cursor-pointer touch-manipulation place-items-center rounded-pill border-[1.5px] p-0 outline-none",
                      "transition-[background-color,border-color,color,transform] duration-[var(--duration-fast)] ease-standard active:scale-[0.97]",
                      "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-outline)]",
                      item.done
                        ? "border-control-on bg-control-on text-control-glyph"
                        : "border-border-strong bg-transparent text-transparent [@media(hover:hover)_and_(pointer:fine)]:hover:border-secondary",
                    ].join(" ")}
                  >
                    <Check size={14} strokeWidth={1.6} aria-hidden="true" />
                  </button>
                ) : (
                  <span
                    aria-hidden="true"
                    className="grid size-5 flex-none place-items-center text-muted"
                  >
                    {item.kind === "reminder" ? (
                      <BellRing size={16} strokeWidth={1.75} />
                    ) : (
                      <StickyNote size={16} strokeWidth={1.75} />
                    )}
                  </span>
                )}
                <span
                  className={[
                    "min-w-0 flex-1 truncate text-sm",
                    item.done
                      ? "text-muted line-through decoration-border-strong"
                      : "text-foreground",
                  ].join(" ")}
                >
                  {item.text}
                </span>
                {item.meta ? (
                  <span className="flex-none text-xs tabular-nums text-muted">{item.meta}</span>
                ) : null}
              </li>
            ))}
          </ul>

          <div
            style={cornerStyle}
            className={[
              "absolute bottom-4",
              corner === "end" ? "end-4" : "start-4",
            ].join(" ")}
          >
            <ActionMorph
              label="Create"
              corner={corner}
              actions={ACTIONS}
              onSubmit={handleSubmit}
            />
          </div>
        </section>

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <Segmented
            label="Save result"
            value={saveFails ? "fail" : "ok"}
            onChange={(value) => setSaveFails(value === "fail")}
            options={[
              { value: "ok", label: "Saving works" },
              { value: "fail", label: "Saving fails" },
            ]}
          />
          <Segmented
            label="Corner"
            value={corner}
            onChange={(value) => setCorner(value === "start" ? "start" : "end")}
            options={[
              { value: "end", label: "Corner: end" },
              { value: "start", label: "Corner: start" },
            ]}
          />
        </div>
      </div>
    </div>
  );
}
