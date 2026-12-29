import { ClaudeLogo, GeminiLogo, GitHubLogo, MistralLogo, OpenAILogo, PostgresLogo } from "./brand-icons";
import type { AiChatHistoryItem, AiChatMessage, ChatModel, ChatSource, ChatSuggestion, ChatStreamEvent } from "./types";

export const sampleModels: ChatModel[] = [
  { id: "claude-opus-5-5", name: "Claude Opus 5.5", note: "Anthropic", mark: ClaudeLogo },
  { id: "claude-sonnet-5-5", name: "Claude Sonnet 5.5", note: "Anthropic", mark: ClaudeLogo },
  { id: "gpt-6-1-sol", name: "GPT-6.1 Sol", note: "OpenAI", mark: OpenAILogo },
  { id: "gemini-4-argon", name: "Gemini 4 Argon", note: "Google", mark: GeminiLogo },
  { id: "mistral-large-4", name: "Mistral Large 4", note: "Mistral AI", mark: MistralLogo },
];

export const sampleSuggestions: ChatSuggestion[] = [
  { label: "Add a NOT NULL column without downtime", icon: "database" },
  { label: "Estimate a backfill for 40M rows", icon: "timer" },
  { label: "Check replication lag on replica-eu-2", icon: "activity" },
];

export const sampleSources: ChatSource[] = [
  { id: "s1", title: "PostgreSQL 17: ALTER TABLE", domain: "postgresql.org", mark: PostgresLogo, snippet: "Adding a constraint with NOT VALID, then validating it, avoids a long scan under an exclusive lock." },
  { id: "s2", title: "PostgreSQL 17: Explicit locking", domain: "postgresql.org", mark: PostgresLogo, snippet: "VALIDATE CONSTRAINT takes a SHARE UPDATE EXCLUSIVE lock, so reads and writes continue." },
  { id: "s3", title: "strong_migrations: Setting NOT NULL on an existing column", domain: "github.com", mark: GitHubLogo, snippet: "A validated check constraint lets SET NOT NULL skip the table scan." },
  { id: "s4", title: "PostgreSQL 17: Client connection defaults", domain: "postgresql.org", mark: PostgresLogo, snippet: "lock_timeout bounds how long a statement waits to acquire a lock before giving up." },
];

const answerOne = `Use a staged migration.

1. Add a nullable column without a default.
2. Backfill about 5,000 rows per transaction.
3. Validate a staged check while reads and writes continue. [1] [2]
4. Set \`NOT NULL\`. The validated check lets Postgres skip the scan. [1] [3]

\`\`\`sql
ALTER TABLE orders ADD COLUMN region text;

ALTER TABLE orders ADD CONSTRAINT orders_region_not_null
  CHECK (region IS NOT NULL) NOT VALID;

ALTER TABLE orders VALIDATE CONSTRAINT orders_region_not_null;
ALTER TABLE orders ALTER COLUMN region SET NOT NULL;
ALTER TABLE orders DROP CONSTRAINT orders_region_not_null;
\`\`\`

Run each \`ALTER\` with a short \`lock_timeout\`, such as \`2s\`, so a statement stuck behind a long query gives up instead of queueing every write behind it. [4]`;

const answerTwo = `About 23 minutes. The table has 40,213,880 rows, so 5,000 rows per batch makes 8,043 batches.

- Per batch: about 120 ms for the update and a 50 ms pause so replicas keep up
- Total: 8,043 × 170 ms ≈ 1,367 s, or just under 23 minutes
- Lag: if replication lag passes 5 s, double the pause instead of shrinking the batch

Walk the primary key in ranges, so every batch uses the index and never rescans finished rows:

\`\`\`sql
UPDATE orders o
SET region = c.region
FROM customers c
WHERE c.id = o.customer_id
  AND o.id >= $1 AND o.id < $1 + 5000
  AND o.region IS NULL;
\`\`\``;

export interface ScriptedTurn {
  user: string;
  events: ChatStreamEvent[];
}

const wait = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const t = setTimeout(resolve, ms);
    signal.addEventListener("abort", () => { clearTimeout(t); reject(new DOMException("Aborted", "AbortError")); }, { once: true });
  });

export const scriptedTurns: ScriptedTurn[] = [
  {
    user: "How can we add a non-null `region` to 40M Postgres orders without blocking writes?",
    events: [
      { type: "reasoning", delta: "A NOT NULL column with no default fails on existing rows, and setting it on a filled column scans 40M rows under an exclusive lock. Safer path: nullable column, batched backfill, a NOT VALID check, validation under a weaker lock, then SET NOT NULL, which can skip the scan. Confirm the lock levels in the docs." },
      { type: "reasoning-end", seconds: 4 },
      { type: "tool", tool: { id: "search", label: "Searched the web", summary: "4 sources", status: "done", icon: "search", queries: ["postgres 17 set not null without table scan", "validate constraint lock level"], sources: sampleSources } },
      { type: "sources", sources: sampleSources },
      { type: "text", delta: answerOne },
    ],
  },
  {
    user: "How long will the backfill take at 5,000 rows per batch?",
    events: [
      { type: "reasoning", delta: "40,213,880 rows at 5,000 per batch is 8,043 batches. At roughly 170 ms a batch including the replica pause, that lands just under 23 minutes." },
      { type: "reasoning-end", seconds: 2 },
      { type: "tool", tool: { id: "query", label: "Queried orders", summary: "40,213,880 rows", status: "done", icon: "database", mark: PostgresLogo, input: "SELECT count(*) FROM orders;", output: "40,213,880 rows" } },
      { type: "text", delta: answerTwo },
    ],
  },
];

export async function* simulatedRespond(
  messages: AiChatMessage[],
  { signal }: { signal: AbortSignal },
): AsyncIterable<ChatStreamEvent> {
  const last = [...messages].reverse().find((m) => m.role === "user")?.content ?? "";
  const turn = scriptedTurns.find((t) => t.user === last);
  await wait(700, signal);
  if (turn) {
    for (const event of turn.events) {
      if (event.type === "tool") {
        yield { type: "tool", tool: { ...event.tool, status: "running", summary: undefined } };
        await wait(1100, signal);
      }
      yield event;
      await wait(event.type === "reasoning" ? 1600 : 350, signal);
    }
    return;
  }
  yield { type: "reasoning", delta: "Reading the conversation and drafting a reply." };
  await wait(900, signal);
  yield { type: "reasoning-end", seconds: 1 };
  yield {
    type: "text",
    delta: `Here is a simulated reply to “${last.slice(0, 80)}”. Wire the \`respond\` prop to your model API to stream a real answer here, with reasoning, tool chips and cited sources.`,
  };
}

const settled = (id: string, user: string, reasoning: string, thoughtFor: number, content: string): AiChatMessage[] => [
  { id: `${id}-u`, role: "user", content: user },
  { id: `${id}-a`, role: "assistant", content, reasoning, thoughtFor, model: "claude-opus-5-5", status: "done" },
];

export const sampleHistory: AiChatHistoryItem[] = [
  {
    id: "partition",
    title: "Partition the events table",
    group: "Today",
    messages: settled(
      "partition",
      "Should we partition events by month or by week? It grows by about 90M rows a month.",
      "Monthly partitions keep each piece vacuumable and the count low; weekly only helps when one month is already slow.",
      3,
      `By month. At about 90M rows a month, each partition stays small enough for quick vacuums and index builds, and the partition count stays low.

- Retention: dropping a month is one \`DETACH PARTITION\` and a \`DROP TABLE\`, with no bulk delete
- Queries: filters on \`created_at\` prune to one or two partitions
- Weekly partitions only pay off once a single month gets slow to vacuum`,
    ),
  },
  {
    id: "status",
    title: "Status page incident draft",
    group: "Previous 7 days",
    messages: settled(
      "status",
      "Draft a status page update for the checkout slowdown on October 14. It was resolved at 15:40 UTC.",
      "Keep it factual: window, impact, cause, fix, and the follow-up change.",
      2,
      `### Resolved: slower checkout

Between 14:55 and 15:40 UTC on October 14, some customers saw checkout take longer than usual. No payment was lost or charged twice. A database migration held a lock for longer than expected; we stopped it, and checkout recovered at 15:40 UTC.

We are adding lock timeouts to every migration, so a schema change cannot hold up checkout again.`,
    ),
  },
  {
    id: "churn",
    title: "Churn interview themes",
    group: "Previous 7 days",
    messages: settled(
      "churn",
      "What themes came up most in this month's churn interviews?",
      "Group the twelve interviews by the reason people gave first, then by what they asked for.",
      3,
      `Three themes account for most of the twelve interviews:

- Pricing clarity: five people could not predict their bill before the invoice arrived
- Onboarding time: four stalled before connecting their first data source
- Missing exports: three needed scheduled CSV exports we do not offer yet`,
    ),
  },
];
