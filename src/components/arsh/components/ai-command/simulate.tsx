import type { ReactNode } from "react";
import { sleep } from "./async";
import { DEFAULT_LABELS } from "./labels";
import { GithubMark, LinearMark, NotionMark, SlackMark, StripeMark } from "./marks";
import type { AiCommandAction, AiCommandAnswer, AiCommandAskContext, AiCommandLabels, AiCommandSource } from "./types";

interface Scenario {
  text: string;
  chunkSizes?: number[];
  sources: AiCommandSource[];
  actions: AiCommandAction[];
}

interface ActionSpec {
  id: string;
  label: string;
  meta: string;
  mark: ReactNode;
  runningLabel: string;
  doneLabel: string;
  doneMeta: string;
  delay: number;
}

function simulatedAction({ id, label, meta, mark, runningLabel, doneLabel, doneMeta, delay }: ActionSpec): AiCommandAction {
  return {
    id,
    label,
    meta,
    mark,
    runningLabel,
    doneLabel,
    doneMeta,
    errorLabel: DEFAULT_LABELS.actionFailed,
    run: async (signal) => {
      await sleep(delay, signal);
      return doneLabel;
    },
  };
}

const sourceMark = "size-3.5";
const actionMark = "size-4";

const EU_ANSWER =
  "Stripe declined 212 of 1,348 EU renewals between 02:00 and 02:40 CET, all with authentication_required[1]. billing-api v4.12 started skipping 3-D Secure for saved cards, which EU issuers still require under SCA, so the nightly retry charged those cards without a challenge[2]. Maya Chen turned the flag off at 08:15 and queued the 212 invoices for another attempt at 14:00 today[3]. Dunning emails are paused, so no customer has been told yet[4].";

const EU_SOURCES: AiCommandSource[] = [
  {
    id: "stripe-declines",
    title: "212 declines",
    description: "Stripe events, 27 Oct 02:00 to 02:40 CET, authentication_required",
    mark: <StripeMark className={sourceMark} />,
  },
  {
    id: "billing-api-1893",
    title: "billing-api #1893",
    description: "GitHub pull request: Skip 3-D Secure for saved cards, merged 26 Oct",
    mark: <GithubMark className={sourceMark} />,
  },
  {
    id: "eng-billing",
    title: "#eng-billing",
    description: "Slack, Maya Chen at 08:15: flag off, retry queued for 14:00",
    mark: <SlackMark className={sourceMark} />,
  },
  {
    id: "failed-renewals",
    title: "Failed renewals",
    description: "Notion runbook: Failed renewals and dunning",
    mark: <NotionMark className={sourceMark} />,
  },
];

const EU_ACTIONS: AiCommandAction[] = [
  simulatedAction({
    id: "linear-issue",
    label: "Create issue in Linear",
    meta: "Billing team, links 4 sources",
    mark: <LinearMark className={actionMark} />,
    runningLabel: "Creating issue",
    doneLabel: "Created ENG-2481",
    doneMeta: DEFAULT_LABELS.simulated,
    delay: 900,
  }),
  simulatedAction({
    id: "notion-doc",
    label: "Open doc in Notion",
    meta: "Failed renewals runbook",
    mark: <NotionMark className={actionMark} />,
    runningLabel: "Opening runbook",
    doneLabel: "Opened the runbook",
    doneMeta: DEFAULT_LABELS.simulatedOpen,
    delay: 850,
  }),
  simulatedAction({
    id: "slack-post",
    label: "Post summary to #eng-billing",
    meta: "As you, with sources",
    mark: <SlackMark className={actionMark} />,
    runningLabel: "Posting summary",
    doneLabel: "Posted summary to #eng-billing",
    doneMeta: DEFAULT_LABELS.simulated,
    delay: 800,
  }),
];

const EU_CHUNK_SIZES = [4, 6, 3, 4, 7, 4, 5, 3, 5, 4, 6, 3, 5, 12];

const EU_SCENARIO: Scenario = {
  text: EU_ANSWER,
  chunkSizes: EU_CHUNK_SIZES,
  sources: EU_SOURCES,
  actions: EU_ACTIONS,
};

const EU_KEYWORDS = [
  "invoice",
  "invoices",
  "eu",
  "decline",
  "renewal",
  "stripe",
  "billing",
  "sca",
  "3-d",
];

function emptyScenario(question: string): Scenario {
  const text = `Nothing in Stripe, GitHub, Slack or Notion mentions “${question}” yet. Try naming a customer, an invoice number or a date, or ask the billing team.`;
  const action = simulatedAction({
    id: "slack-ask",
    label: "Ask in #eng-billing",
    meta: "Posts your question as you",
    mark: <SlackMark className={actionMark} />,
    runningLabel: "Posting question",
    doneLabel: "Posted question to #eng-billing",
    doneMeta: DEFAULT_LABELS.simulated,
    delay: 750,
  });
  return { text, sources: [], actions: [action] };
}

function pickScenario(question: string): Scenario {
  const lower = question.toLowerCase();
  return EU_KEYWORDS.some((keyword) => lower.includes(keyword)) ? EU_SCENARIO : emptyScenario(question.trim());
}

const CHUNK_SIZES = [3, 4, 3, 5, 3, 4, 4, 3];

/** Split answer text into streaming chunks. Reduced motion reveals in large steps. */
export function chunkAnswer(text: string, reduced: boolean, sizes?: number[]): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const chunks: string[] = [];
  let index = 0;
  let step = 0;
  while (index < words.length) {
    const size = reduced ? 26 : (sizes?.[step] ?? CHUNK_SIZES[step % CHUNK_SIZES.length] ?? 4);
    const slice = words.slice(index, index + size).join(" ");
    chunks.push(index === 0 ? slice : ` ${slice}`);
    index += size;
    step += 1;
  }
  return chunks;
}

/** Built-in simulated engine: think, show sources, stream the answer, then offer actions. */
export async function simulateAsk(
  question: string,
  context: AiCommandAskContext,
  reduced: boolean,
  labels: AiCommandLabels = DEFAULT_LABELS,
): Promise<AiCommandAnswer> {
  const scenario = pickScenario(question);
  const hasSources = scenario.sources.length > 0;
  await sleep(reduced ? 120 : 500, context.signal);
  if (hasSources) {
    context.setSources(scenario.sources);
    await sleep(reduced ? 70 : 300, context.signal);
  } else {
    await sleep(reduced ? 20 : 250, context.signal);
  }
  const delay = reduced ? 20 : hasSources ? 42 : 30;
  for (const chunk of chunkAnswer(scenario.text, reduced, scenario.chunkSizes)) {
    await sleep(delay, context.signal);
    context.append(chunk);
  }
  if (hasSources) await sleep(reduced ? 40 : 280, context.signal);
  const actions = scenario.actions.map((action) => ({
    ...action,
    errorLabel: labels.actionFailed,
    doneMeta: action.id === "notion-doc" ? labels.simulatedOpen : labels.simulated,
  }));
  return { actions };
}
