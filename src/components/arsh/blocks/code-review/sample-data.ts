import type { Person, PullRequest, ReviewFile, ReviewThread } from "./types";

export const sampleViewer: Person = { id: "olivia", name: "Olivia Bennett", tone: "violet" };
const daniel: Person = { id: "daniel", name: "Daniel Kim", tone: "sky" };
const marcus: Person = { id: "marcus", name: "Marcus Johnson", tone: "green" };
const chloe: Person = { id: "chloe", name: "Chloe Nguyen", tone: "peach" };

export const samplePull: PullRequest = {
  title: "Retry failed webhook deliveries with backoff", number: 2184,
  headBranch: "daniel/webhook-backoff", baseBranch: "main",
  commitCount: 4, author: daniel,
};

const L = (id: string, type: "ctx" | "add" | "del", text: string) => ({ id, type, text });
const H = (id: string, oldStart: number, newStart: number, text: string, context?: string) =>
  ({ id, type: "hunk" as const, text, oldStart, newStart, context });

export const sampleFiles: ReviewFile[] = [
  { id: "backoff", path: "src/webhooks/backoff.ts", language: "ts", status: "added", lines: [
    H("b-h", 0, 1, "@@ −0,0 +1,11 @@"),
    L("b1", "add", "export const MAX_ATTEMPTS = 8;"),
    L("b2", "add", "const BASE_DELAY_MS = 30_000;"),
    L("b3", "add", ""),
    L("b4", "add", "/**"),
    L("b5", "add", " * Exponential backoff with full jitter, so retries from many"),
    L("b6", "add", " * endpoints never land on the queue at the same moment."),
    L("b7", "add", " */"),
    L("b8", "add", "export function nextDelay(attempt: number, random = Math.random) {"),
    L("b9", "add", "  const ceiling = BASE_DELAY_MS * 2 ** (attempt - 1);"),
    L("b10", "add", "  return Math.round(random() * ceiling);"),
    L("b11", "add", "}"),
  ]},
  { id: "deliver", path: "src/webhooks/deliver.ts", language: "ts", status: "modified", lines: [
    H("d-h1", 1, 1, "@@ −1,3 +1,5 @@"),
    L("d1", "ctx", 'import { signPayload } from "./sign";'),
    L("d2", "add", 'import { MAX_ATTEMPTS, nextDelay } from "./backoff";'),
    L("d3", "add", 'import { markEndpointFailing } from "./endpoints";'),
    L("d4", "ctx", 'import type { Endpoint, WebhookEvent } from "./types";'),
    L("d5", "ctx", 'import { queue } from "../queues";'),
    H("d-h2", 24, 26, "@@ −24,16 +26,22 @@", "export async function deliver("),
    L("d6", "ctx", "export async function deliver(event: WebhookEvent, endpoint: Endpoint, attempt = 1) {"),
    L("d7", "ctx", "  const body = JSON.stringify(event.payload);"),
    L("d8", "ctx", "  const signature = signPayload(body, endpoint.secret);"),
    L("d9", "ctx", ""),
    L("d10", "ctx", "  const response = await fetch(endpoint.url, {"),
    L("d11", "ctx", '    method: "POST",'),
    L("d12", "ctx", '    headers: { "content-type": "application/json", "x-halden-signature": signature },'),
    L("d13", "ctx", "    body,"),
    L("d14", "add", "    signal: AbortSignal.timeout(10_000),"),
    L("d15", "ctx", "  });"),
    L("d16", "ctx", ""),
    L("d17", "del", "  if (!response.ok) {"),
    L("d18", "del", "    await queue.webhooks.add(event, { delay: 60_000 });"),
    L("d19", "del", "    return { delivered: false };"),
    L("d20", "del", "  }"),
    L("d21", "del", "  return { delivered: true };"),
    L("d22", "add", "  if (response.ok) return { delivered: true, attempt };"),
    L("d23", "add", ""),
    L("d24", "add", "  if (attempt >= MAX_ATTEMPTS) {"),
    L("d25", "add", "    await markEndpointFailing(endpoint.id, response.status);"),
    L("d26", "add", "    return { delivered: false, attempt };"),
    L("d27", "add", "  }"),
    L("d28", "add", ""),
    L("d29", "add", "  const delay = nextDelay(attempt);"),
    L("d30", "add", "  await queue.webhooks.add(event, { delay, attempt: attempt + 1 });"),
    L("d31", "add", "  return { delivered: false, attempt, retryIn: delay };"),
    L("d32", "ctx", "}"),
  ]},
  { id: "test", path: "src/webhooks/deliver.test.ts", language: "ts", status: "modified", lines: [
    H("t-h", 18, 18, "@@ −18,5 +18,19 @@", 'describe("deliver", () => {'),
    L("t1", "ctx", '  it("marks the event delivered on a 2xx", async () => {'),
    L("t2", "ctx", "    mockFetch(200);"),
    L("t3", "del", "    expect(await deliver(event, endpoint)).toEqual({ delivered: true });"),
    L("t4", "add", "    expect(await deliver(event, endpoint)).toEqual({ delivered: true, attempt: 1 });"),
    L("t5", "ctx", "  });"),
    L("t6", "add", ""),
    L("t7", "add", '  it("schedules a retry with backoff on a 5xx", async () => {'),
    L("t8", "add", "    mockFetch(503);"),
    L("t9", "add", "    const result = await deliver(event, endpoint, 2);"),
    L("t10", "add", "    expect(result).toMatchObject({ delivered: false, attempt: 2 });"),
    L("t11", "add", "    expect(queue.webhooks.add).toHaveBeenCalledWith(event, expect.objectContaining({ attempt: 3 }));"),
    L("t12", "add", "  });"),
    L("t13", "add", ""),
    L("t14", "add", '  it("stops after the last attempt", async () => {'),
    L("t15", "add", "    mockFetch(500);"),
    L("t16", "add", "    await deliver(event, endpoint, MAX_ATTEMPTS);"),
    L("t17", "add", "    expect(markEndpointFailing).toHaveBeenCalledWith(endpoint.id, 500);"),
    L("t18", "add", "    expect(queue.webhooks.add).not.toHaveBeenCalled();"),
    L("t19", "add", "  });"),
    L("t20", "ctx", "});"),
  ]},
  { id: "queues", path: "src/config/queues.ts", language: "ts", status: "modified", lines: [
    H("q-h", 4, 4, "@@ −4,4 +4,4 @@", "export const queue = {"),
    L("q1", "ctx", "export const queue = {"),
    L("q2", "del", '  webhooks: createQueue("webhooks", { concurrency: 20 }),'),
    L("q3", "add", '  webhooks: createQueue("webhooks", { concurrency: 20, removeOnComplete: 1_000 }),'),
    L("q4", "ctx", '  emails: createQueue("emails", { concurrency: 5 }),'),
    L("q5", "ctx", "};"),
  ]},
  { id: "docs", path: "docs/webhooks.md", language: "md", status: "modified", lines: [
    H("m-h", 41, 41, "@@ −41,3 +41,5 @@", "## Retries"),
    L("m1", "ctx", "## Retries"),
    L("m2", "ctx", ""),
    L("m3", "del", "Failed deliveries are retried once after a minute."),
    L("m4", "add", "Failed deliveries are retried up to 8 times with exponential backoff"),
    L("m5", "add", "and full jitter, starting at 30 seconds. After the last attempt the"),
    L("m6", "add", "endpoint is marked as failing and the workspace owner gets an email."),
  ]},
];

export const sampleThreads: ReviewThread[] = [
  { id: "th-jitter", fileId: "backoff", lineId: "b7", label: "Lines 4–7", resolved: true, comments: [
    { id: "c1", author: chloe, time: "52 min ago", body: "Full jitter can retry almost instantly on the first attempt. Is that intended?" },
    { id: "c2", author: daniel, time: "41 min ago", body: "Yes. The new test covers the spread." },
  ]},
  { id: "th-cap", fileId: "backoff", lineId: "b9", label: "Line 9", comments: [
    { id: "c3", author: marcus, time: "38 min ago", body: "Can we cap retries at 15 minutes? The eighth waits over an hour." },
  ], suggestion: {
    replaces: ["b9"],
    lines: ["  const ceiling = Math.min(BASE_DELAY_MS * 2 ** (attempt - 1), 15 * 60_000);"],
  }},
];
