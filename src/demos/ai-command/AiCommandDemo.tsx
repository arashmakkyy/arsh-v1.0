"use client";

import { useState } from "react";
import {
  CreditCard,
  Download,
  Gauge,
  KeyRound,
  Rocket,
  ScrollText,
  Undo2,
  UserPlus,
} from "lucide-react";
import {
  AiCommand,
  GithubMark,
  LinearMark,
  SlackMark,
  type AiCommandAction,
  type AiCommandAsk,
  type AiCommandItem,
} from "../../components/arsh/components/ai-command";

const MODES = [
  { id: "walkthrough", label: "Walkthrough" },
  { id: "wired", label: "Wired" },
] as const;

type ModeId = (typeof MODES)[number]["id"];

const ICON = "size-4";
const SOURCE_MARK = "size-3.5";
const ACTION_MARK = "size-4";

const ITEMS: AiCommandItem[] = [
  {
    id: "deployments",
    label: "Deployments",
    group: "Suggested",
    meta: "Engineering",
    icon: <Rocket className={ICON} />,
    keywords: ["release", "production", "ship"],
    suggested: true,
  },
  {
    id: "usage",
    label: "Usage & limits",
    group: "Pages",
    meta: "Settings",
    icon: <Gauge className={ICON} />,
    keywords: ["quota", "credits", "rate"],
  },
  {
    id: "invoices",
    label: "Invoices",
    group: "Pages",
    meta: "Billing",
    icon: <CreditCard className={ICON} />,
    keywords: ["billing", "payments", "receipts"],
  },
  {
    id: "api-keys",
    label: "API keys",
    group: "Pages",
    meta: "Developers",
    icon: <KeyRound className={ICON} />,
    keywords: ["tokens", "secrets"],
  },
  {
    id: "audit-log",
    label: "Audit log",
    group: "Pages",
    meta: "Security",
    icon: <ScrollText className={ICON} />,
    keywords: ["events", "history"],
  },
  {
    id: "invite",
    label: "Invite teammate",
    group: "Actions",
    meta: "Members",
    icon: <UserPlus className={ICON} />,
    shortcut: "I",
    keywords: ["team", "member", "workspace"],
  },
  {
    id: "export",
    label: "Export customers as CSV",
    group: "Actions",
    meta: "Growth",
    icon: <Download className={ICON} />,
    shortcut: "E",
    keywords: ["download", "csv"],
  },
];

const SOURCES = [
  {
    id: "deploy-482",
    title: "deploy #482",
    description: "Production deploy of api@2.4.2 finished in 2m 14s.",
    mark: <GithubMark className={SOURCE_MARK} />,
  },
  {
    id: "releases",
    title: "#releases",
    description: "Release thread with the rollback steps for v2.4.1.",
    mark: <SlackMark className={SOURCE_MARK} />,
  },
  {
    id: "eng-2510",
    title: "ENG-2510",
    description: "Linear issue tracking the elevated 5xx rate on checkout.",
    mark: <LinearMark className={SOURCE_MARK} />,
  },
];

const ANSWER =
  "Production is healthy on api@2.4.2. The deploy finished in 2m 14s [1], and the 5xx rate on checkout is back under 0.2%. The team kept the rollback steps for v2.4.1 in #releases [2] in case errors climb again [3].";

function wait(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const abort = () => {
      window.clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    };
    const timer = window.setTimeout(() => {
      signal.removeEventListener("abort", abort);
      resolve();
    }, ms);
    if (signal.aborted) {
      abort();
      return;
    }
    signal.addEventListener("abort", abort, { once: true });
  });
}

const ACTIONS: AiCommandAction[] = [
  {
    id: "rollback",
    label: "Roll back to v2.4.1",
    meta: "Deploy",
    mark: <Undo2 className={ACTION_MARK} />,
    runningLabel: "Rolling back…",
    doneLabel: "Rolled back to v2.4.1",
    errorLabel: "Rollback failed",
    run: async (signal) => {
      await wait(900, signal);
      return "Rolled back to v2.4.1";
    },
  },
  {
    id: "post-update",
    label: "Post update to #releases",
    meta: "Slack",
    mark: <SlackMark className={ACTION_MARK} />,
    runningLabel: "Posting update…",
    doneLabel: "Posted to #releases",
    errorLabel: "Post failed",
    run: async (signal) => {
      await wait(800, signal);
      return "Posted to #releases";
    },
  },
];

const handleAsk: AiCommandAsk = async (_question, { signal, append, setSources }) => {
  await wait(420, signal);
  setSources(SOURCES);
  const words = ANSWER.split(" ");
  for (let index = 0; index < words.length; index += 5) {
    await wait(34, signal);
    const slice = words.slice(index, index + 5).join(" ");
    append(index === 0 ? slice : ` ${slice}`);
  }
  return { actions: ACTIONS };
};

export function AiCommandDemo() {
  const [mode, setMode] = useState<ModeId>("walkthrough");
  const [status, setStatus] = useState<string | null>(null);

  const selectMode = (next: ModeId) => {
    setMode(next);
    setStatus(null);
  };

  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-4 font-sans text-foreground sm:p-6">
      <div className="flex w-full max-w-[680px] flex-col gap-3">
        <div
          role="group"
          aria-label="Preview mode"
          className="inline-flex w-fit items-center gap-0.5 rounded-control border border-border bg-surface-muted/70 p-0.5"
        >
          {MODES.map((item) => {
            const active = item.id === mode;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => selectMode(item.id)}
                className={[
                  "inline-flex h-7 items-center justify-center rounded-[9px] px-2.5 text-xs font-medium leading-none outline-none transition-[background-color,color,box-shadow] duration-150 focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset motion-reduce:transition-none",
                  active ? "bg-surface text-foreground shadow-resting ring-1 ring-border" : "text-muted hover:text-foreground",
                ].join(" ")}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {mode === "walkthrough" ? (
          <AiCommand key="walkthrough" />
        ) : (
          <AiCommand
            key="wired"
            items={ITEMS}
            onAsk={handleAsk}
            onAction={(_action, result) => setStatus(result)}
            onSelect={(item) => setStatus(`Opened ${item.label}`)}
            suggestedQuestions={[
              "Is production healthy after this week's deploy?",
              "What changed in api@2.4.2?",
            ]}
          />
        )}

        <p className="min-h-5 text-center text-xs leading-5 text-muted" aria-live="polite">
          <bdi>
            {mode === "walkthrough"
              ? "Sample workspace walkthrough. Nothing calls a real service."
              : status ?? "Search, or press Tab to ask about this week's deploy."}
          </bdi>
        </p>
      </div>
    </div>
  );
}
