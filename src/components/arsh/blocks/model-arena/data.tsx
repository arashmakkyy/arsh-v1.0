import { ClaudeLogo, DeepSeekLogo, GeminiLogo, GrokLogo, MistralLogo, OpenAILogo } from "./brand-icons";
import type { ArenaModel, ArenaPrompt } from "./types";

export const arenaModels: ArenaModel[] = [
  { id: "claude-opus-5-5", name: "Claude Opus 5.5", provider: "Anthropic", mark: ClaudeLogo, price: { input: 3, output: 20.5 }, color: "var(--series-4)" },
  { id: "gpt-6-1-sol", name: "GPT-6.1 Sol", provider: "OpenAI", mark: OpenAILogo, price: { input: 2.5, output: 30.5 }, color: "var(--series-3)" },
  { id: "gemini-4-argon", name: "Gemini 4 Argon", provider: "Google", mark: GeminiLogo, price: { input: 1.25, output: 5 }, color: "var(--series-1)" },
  { id: "grok-4-7", name: "Grok 4.7", provider: "xAI", mark: GrokLogo, price: { input: 2, output: 6 }, color: "var(--series-2)" },
  { id: "claude-sonnet-5-5", name: "Claude Sonnet 5.5", provider: "Anthropic", mark: ClaudeLogo, price: { input: 2, output: 6.4 }, color: "var(--series-4)" },
  { id: "deepseek-v4-1-flash", name: "DeepSeek V4.1 Flash", shortName: "DeepSeek Flash", provider: "DeepSeek", mark: DeepSeekLogo, price: { input: 0.27, output: 1.1 }, color: "var(--series-3)" },
  { id: "mistral-large-4", name: "Mistral Large 4", provider: "Mistral", mark: MistralLogo, price: { input: 2, output: 6 }, color: "var(--series-4)" },
];

export const arenaPrompts: ArenaPrompt[] = [
  { id: "sql", label: "Top customers in SQL", text: "Write a Postgres query for the top 5 customers by revenue in Q3 2026, with their order count." },
  { id: "mutex", label: "Mutex or semaphore", text: "Explain the difference between a mutex and a semaphore with a small example." },
  { id: "decline", label: "Decline a meeting", text: "Write a polite email declining a recurring meeting that no longer needs me." },
];

const SQL_A = `Here's a query that ranks customers by paid revenue for Q3 2026 (July 1 to September 30):

\`\`\`sql
select
  c.id,
  c.name,
  count(o.id)                as orders,
  sum(o.total_cents) / 100.0 as revenue
from orders o
join customers c on c.id = o.customer_id
where o.status = 'paid'
  and o.created_at >= '${`2026-07-01`}'
  and o.created_at <  '${`2026-10-01`}'
group by c.id, c.name
order by revenue desc
limit 5;
\`\`\`

A few choices worth checking against your schema:

- **Half-open range.** \`< '${`2026-10-01`}'\` keeps every order placed on September 30, which \`between\` would cut off at midnight.
- **Paid orders only.** Refunds and drafts are left out. Drop the status filter if you report gross bookings.
- **Ties.** If two customers share fifth place, swap \`limit 5\` for \`fetch first 5 rows with ties\`.`;

const SQL_B = `\`\`\`sql
with q3 as (
  select customer_id, count(*) as order_count, sum(total_cents) as revenue_cents
  from orders
  where status = 'paid'
    and created_at >= date '${`2026-07-01`}'
    and created_at <  date '${`2026-10-01`}'
  group by customer_id
)
select c.name, q3.order_count, round(q3.revenue_cents / 100.0, 2) as revenue_usd
from q3
join customers c on c.id = q3.customer_id
order by q3.revenue_cents desc
limit 5;
\`\`\`

**Why a CTE:** orders are aggregated first, so the join touches one row per customer instead of one per order.

**Speed tip:** an index on \`orders (status, created_at) include (customer_id, total_cents)\` turns this into an index-only scan.`;

const MUTEX_A = `A **mutex** is a lock with an owner: the thread that locks it is the only one that can unlock it. A **semaphore** is a counter with no owner: any thread can signal it, and waiters proceed while the count is above zero.

- **Use a mutex** to protect shared state, like a cache map that only one thread may mutate at a time.
- **Use a semaphore** to limit concurrency, like allowing at most four downloads at once.

\`\`\`ts
const gate = new Semaphore(4); // four permits
await gate.acquire();
try { await download(url); } finally { gate.release(); }
\`\`\`

Rule of thumb: mutexes guard data, semaphores guard capacity. If you reach for a semaphore with one permit, you probably wanted a mutex — you lose ownership checks and priority inheritance.`;

const MUTEX_B = `Think of a mutex as a **key to a room**: one thread holds it, everyone else waits outside, and only the holder can give the key back. A semaphore is a **ticket counter**: it hands out N tickets, and any thread can return one.

\`\`\`ts
mutex.lock();
try { balance += amount; } finally { mutex.unlock(); }
\`\`\`

- Mutex: binary, owned, protects a critical section.
- Semaphore: counting, unowned, limits how many threads do something at once — a connection pool of 10, say.

The ownership rule is the practical difference: unlocking someone else's mutex is a bug most runtimes catch, while signalling a semaphore from another thread is normal, intended use.`;

const DECLINE_A = `Subject: Stepping back from the weekly sync

Hi Priya,

Thanks for including me in the Tuesday sync. Looking at the last few agendas, the decisions there no longer touch my work, so I'll step back from the recurring invite to keep the group small.

I'm glad to join ad hoc whenever something needs my input — just send the topic ahead of time and I'll come prepared. I'll keep reading the notes, and if anything changes on my side I'll ask to rejoin.

Thanks again for understanding,

Maya`;

const DECLINE_B = `Hi team,

A quick note on the Thursday planning meeting: my part of the project wrapped up last month, so I don't think I need a standing seat anymore. I'll decline the series from next week.

Please loop me in whenever a decision affects the API surface — a short message with the question is enough, and I'll reply the same day. The shared notes are a great substitute in the meantime.

Appreciate you keeping me in the loop this far.

Best,
Maya`;

/** Scripted answers per prompt id, one per side. */
export const arenaAnswers: Record<string, [string, string]> = {
  sql: [SQL_A, SQL_B],
  mutex: [MUTEX_A, MUTEX_B],
  decline: [DECLINE_A, DECLINE_B],
};
