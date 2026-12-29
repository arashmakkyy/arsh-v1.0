import {
  ClaudeLogo,
  ConfluenceLogo,
  GeminiLogo,
  GoogleDriveLogo,
  NotionLogo,
  OpenAILogo,
  ZendeskLogo,
} from "./brand-icons";
import type {
  WizardAnswer,
  WizardGuardrail,
  WizardModel,
  WizardOption,
  WizardSource,
} from "./types";

/** Fictional sample workspace mark: a clean geometric paper-plane glyph. */
export function NorthwindMark() {
  return (
    <svg width={24} height={24} viewBox="0 0 24 24" aria-hidden focusable="false">
      <path d="M12 2.5 5 20.5 12 16.8Z" fill="currentColor" />
      <path d="M12 2.5 19 20.5 12 16.8Z" fill="currentColor" opacity={0.45} />
    </svg>
  );
}

export const DEFAULT_SOURCES: WizardSource[] = [
  { id: "notion", name: "Notion", count: 1284, unit: "pages", mark: <NotionLogo size={20} /> },
  {
    id: "google-drive",
    name: "Google Drive",
    count: 1677,
    unit: "files",
    mark: <GoogleDriveLogo size={20} />,
  },
  { id: "confluence", name: "Confluence", count: 642, unit: "pages", mark: <ConfluenceLogo size={20} /> },
  {
    id: "zendesk",
    name: "Zendesk",
    count: 309,
    unit: "articles",
    // Reference renders this mark monochrome in the foreground color.
    mark: (
      <span className="inline-flex text-foreground [&_path]:fill-current">
        <ZendeskLogo size={20} />
      </span>
    ),
  },
];

export const DEFAULT_MODELS: WizardModel[] = [
  {
    id: "claude-sonnet",
    name: "Claude Sonnet 5.5",
    shortName: "Sonnet 5.5",
    note: "Anthropic",
    mark: <ClaudeLogo size={16} />,
  },
  { id: "gpt-sol", name: "GPT-6.1 Sol", note: "OpenAI", mark: <OpenAILogo size={16} /> },
  { id: "gemini-argon", name: "Gemini 4 Argon", note: "Google", mark: <GeminiLogo size={16} /> },
];

export const DEFAULT_TONES: WizardOption[] = [
  { value: "concise", label: "Concise" },
  { value: "friendly", label: "Friendly" },
  { value: "formal", label: "Formal" },
];

export const DEFAULT_GUARDRAILS: WizardGuardrail[] = [
  { id: "cite", label: "Cite a source in every answer", defaultOn: true },
  { id: "handoff", label: "Hand off to a person when unsure", defaultOn: true },
  { id: "redact", label: "Redact personal data", defaultOn: false },
];

export const DEFAULT_SUGGESTIONS: string[] = [
  "How do I issue a partial refund?",
  "What is our SLA for enterprise tickets?",
  "Can customers export their data?",
];

interface SimulatedScript {
  match: string[];
  segments: string[];
  citations: { sourceId: string; title: string }[];
}

const SCRIPTS: SimulatedScript[] = [
  {
    match: ["refund"],
    segments: [
      "Open the order in Stripe, choose Refund and enter the partial amount.",
      "Anything over $500 needs a team lead's approval before you send it.",
      "The money reaches the original card in 5 to 10 business days.",
    ],
    citations: [
      { sourceId: "notion", title: "Refund policy" },
      { sourceId: "confluence", title: "Billing approvals" },
      { sourceId: "google-drive", title: "Billing FAQ 2026.pdf" },
    ],
  },
  {
    match: ["sla", "enterprise"],
    segments: [
      "Enterprise tickets get a first response within 1 hour during business hours.",
      "The resolution target is 8 business hours, with updates every 2 hours.",
      "Escalate to the on-call lead if a ticket risks missing either target.",
    ],
    citations: [
      { sourceId: "notion", title: "Support SLA" },
      { sourceId: "confluence", title: "Enterprise support tiers" },
      { sourceId: "google-drive", title: "SLA matrix 2026.pdf" },
    ],
  },
  {
    match: ["export", "data"],
    segments: [
      "Customers can export their data from Settings, then Privacy.",
      "The export arrives as a CSV download link within 24 hours.",
      "Admins can also schedule a monthly export for the whole workspace.",
    ],
    citations: [
      { sourceId: "notion", title: "Data export guide" },
      { sourceId: "zendesk", title: "Exporting customer data" },
      { sourceId: "google-drive", title: "Privacy handbook.pdf" },
    ],
  },
];

/** Simulated answer whose citations only reference connected sources. */
export function simulatedAnswer(question: string, connectedIds: string[]): WizardAnswer {
  const q = question.toLowerCase();
  const script = SCRIPTS.find((s) => s.match.some((m) => q.includes(m))) ?? SCRIPTS[0]!;
  const usable = script.citations
    .map((citation, i) => ({ citation, segment: script.segments[i]! }))
    .filter(({ citation }) => connectedIds.includes(citation.sourceId));
  const picked = usable.length > 0 ? usable : [{ citation: script.citations[0]!, segment: script.segments[0]! }];
  return {
    text: picked.map(({ segment }, i) => `${segment} [${i + 1}]`).join(" "),
    citations: picked.map(({ citation }) => citation),
  };
}
