import type {
  TldrArticle,
  TldrKeyPoint,
  TldrLength,
  TldrRequest,
  TldrStreamEvent,
} from "./types";
import { TLDR_POINT_COUNTS } from "./types";

export const tldrSampleArticle: TldrArticle = {
  title: "Syncing large workspaces 4× faster",
  source: { name: "Linear blog" },
  author: { name: "Olivia Bennett" },
  date: "Oct 21",
  readingTime: "2 min read",
  paragraphs: [
    {
      id: "problem",
      text: "Last spring our largest customers started to feel it. Workspaces with more than 400,000 issues took up to 11 seconds to become interactive on a cold start, and every reconnect after a laptop woke from sleep replayed thousands of changes the client already had. Sync was designed for teams of fifty. It was now serving companies of five thousand.",
    },
    {
      id: "root-cause",
      text: "The root cause was the bootstrap payload. On first load, the client downloaded a full snapshot of every issue, comment and project it could see, then applied changes on top. For a workspace with 400,000 issues that snapshot was 180 MB of JSON, and parsing it blocked the main thread long before anything appeared on screen.",
    },
    {
      id: "partial-bootstrapping",
      text: "We replaced the snapshot with partial bootstrapping. The client now loads only the teams, views and issues the first screen needs, about 2 percent of a typical large workspace, and streams the rest in the background over the same connection. Anything else is fetched the first time a view asks for it, then kept in IndexedDB for the next visit.",
    },
    {
      id: "reconnects",
      text: "Reconnects now carry a sequence number per model instead of one global cursor. A client coming back online sends the last number it saw for each model, and the server returns only what changed since. A laptop that slept through the weekend catches up in about 300 milliseconds instead of replaying 40,000 changes.",
    },
    {
      id: "results",
      text: "The results held across every cohort we measured. Median time to interactive for the largest workspaces fell from 11.2 to 2.6 seconds, memory on first load dropped by 58 percent, and sync-related support tickets fell by two thirds in the month after the rollout finished on October 6.",
    },
    {
      id: "next",
      text: "Partial bootstrapping is now on for every workspace, with no setting to change. Next we are moving search indexing into a web worker, so typing in the command menu never waits on the network, and in November we are publishing the sync protocol docs for integration partners.",
    },
  ],
};

const SUMMARIES: Record<TldrLength, string> = {
  1: "Linear made sync about 4x faster for its largest workspaces by replacing the full bootstrap snapshot with partial bootstrapping. Median time to interactive fell from 11.2 to 2.6 seconds, and first-load memory dropped 58 percent.",
  2: "Linear made sync about 4x faster for its largest workspaces by replacing the full bootstrap snapshot with partial bootstrapping. The client now loads only what the first screen needs, about 2 percent of the workspace, and streams the rest in the background. Median time to interactive fell from 11.2 to 2.6 seconds, and first-load memory dropped 58 percent.",
  3: "Linear made sync about 4x faster for its largest workspaces by replacing the full bootstrap snapshot with partial bootstrapping. The client now loads only what the first screen needs, about 2 percent of the workspace, and streams the rest in the background. Reconnects use a sequence number per model, so a laptop that slept all weekend catches up in about 300 ms instead of replaying 40,000 changes. Median time to interactive fell from 11.2 to 2.6 seconds, and first-load memory dropped 58 percent.",
  4: "Linear made sync about 4x faster for its largest workspaces by replacing the full bootstrap snapshot with partial bootstrapping. The old 180 MB snapshot blocked the main thread for up to 11 seconds in workspaces with 400,000 issues. The client now loads only what the first screen needs, about 2 percent of the workspace, and streams the rest in the background. Reconnects use a sequence number per model, so a laptop that slept all weekend catches up in about 300 ms instead of replaying 40,000 changes.\n\nMedian time to interactive fell from 11.2 to 2.6 seconds, and first-load memory dropped 58 percent.",
  5: "Linear made sync about 4x faster for its largest workspaces by replacing the full bootstrap snapshot with partial bootstrapping. The old 180 MB snapshot blocked the main thread for up to 11 seconds in workspaces with 400,000 issues. The client now loads only what the first screen needs, about 2 percent of the workspace, and streams the rest in the background. Reconnects use a sequence number per model, so a laptop that slept all weekend catches up in about 300 ms instead of replaying 40,000 changes.\n\nMedian time to interactive fell from 11.2 to 2.6 seconds, and first-load memory dropped 58 percent. Sync-related support tickets fell by two thirds after the rollout finished on October 6. Next up: search indexing in a web worker, and public sync protocol docs for partners in November.",
};

const ALL_POINTS: TldrKeyPoint[] = [
  {
    text: "Workspaces with over 400,000 issues took up to 11 seconds to become interactive on a cold start.",
    source: "problem",
  },
  {
    text: "The old 180 MB JSON snapshot blocked the main thread before anything rendered.",
    source: "root-cause",
  },
  {
    text: "Partial bootstrapping loads about 2 percent of a workspace up front and streams the rest in the background.",
    source: "partial-bootstrapping",
  },
  {
    text: "A sequence number per model lets a client that slept all weekend catch up in about 300 ms.",
    source: "reconnects",
  },
  {
    text: "Median time to interactive fell from 11.2 to 2.6 seconds for the largest workspaces.",
    source: "results",
  },
  {
    text: "First-load memory dropped 58 percent and sync support tickets fell by two thirds.",
    source: "results",
  },
  {
    text: "Search indexing moves to a web worker next, and the sync protocol docs open to partners in November.",
    source: "next",
  },
];

const POINT_SETS: Record<TldrLength, number[]> = {
  1: [2, 3, 4],
  2: [1, 2, 3, 4],
  3: [1, 2, 3, 4, 5],
  4: [0, 1, 2, 3, 4, 5],
  5: [0, 1, 2, 3, 4, 5, 6],
};

function leadSentence(text: string): string {
  const match = text.match(/^[^.!?]+[.!?]/);
  return (match ? match[0] : text).trim();
}

function simulatedResult(request: TldrRequest): string | TldrKeyPoint[] {
  const isSample =
    request.article.title === tldrSampleArticle.title &&
    request.article.paragraphs.length === tldrSampleArticle.paragraphs.length;
  if (request.mode === "summary") {
    if (isSample) return SUMMARIES[request.length];
    const words = request.article.paragraphs
      .map((paragraph) => leadSentence(paragraph.text))
      .join(" ")
      .split(/\s+/);
    return words.slice(0, request.targetWords).join(" ");
  }
  if (isSample) return POINT_SETS[request.length].map((index) => ALL_POINTS[index]!);
  const count = TLDR_POINT_COUNTS[request.length];
  return request.article.paragraphs
    .slice(0, count)
    .map((paragraph) => ({ text: leadSentence(paragraph.text), source: paragraph.id }));
}

/** Split text into 3–8 word chunks, keeping paragraph breaks attached. */
export function chunkText(text: string): string[] {
  const chunks: string[] = [];
  let rest = text;
  let size = 3;
  while (rest.length > 0) {
    const words = rest.split(/(?<=\s)/);
    let taken = 0;
    let count = 0;
    while (taken < words.length && count < size) {
      if (words[taken]!.trim()) count += 1;
      taken += 1;
      if (/\n\n$/.test(words.slice(0, taken).join(""))) break;
    }
    chunks.push(words.slice(0, taken).join(""));
    rest = words.slice(taken).join("");
    size = size >= 8 ? 3 : size + 1;
  }
  return chunks.filter(Boolean);
}

function wait(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }
    const timer = setTimeout(resolve, ms);
    signal.addEventListener(
      "abort",
      () => {
        clearTimeout(timer);
        reject(new DOMException("Aborted", "AbortError"));
      },
      { once: true },
    );
  });
}

/** Pace a finished result as stream events, honoring the AbortSignal. */
export async function* streamResult(
  result: string | TldrKeyPoint[],
  signal: AbortSignal,
): AsyncIterable<TldrStreamEvent> {
  if (typeof result === "string") {
    for (const chunk of chunkText(result)) {
      await wait(35, signal);
      yield { type: "text", text: chunk };
    }
    return;
  }
  for (const point of result) {
    yield { type: "point", source: point.source };
    for (const chunk of chunkText(point.text)) {
      await wait(35, signal);
      yield { type: "text", text: chunk };
    }
  }
}

/** The built-in simulation: authored sample results, streamed in chunks. */
export async function* simulateTldr(
  request: TldrRequest,
  options?: { fail?: boolean; thinkMs?: number },
): AsyncIterable<TldrStreamEvent> {
  await wait(options?.thinkMs ?? 700, request.signal);
  if (options?.fail) throw new Error("The model did not respond in time.");
  yield* streamResult(simulatedResult(request), request.signal);
}
