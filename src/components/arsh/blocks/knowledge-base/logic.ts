import { useEffect } from "react";
import { retrieveSample } from "./data";
import type { RankedChunk } from "./result-row";
import { STEPS, stepIndex } from "./source-row";
import type {
  KnowledgeChunk,
  KnowledgeSource,
  RetrievalSettings,
  RetrievedChunk,
} from "./types";

/** Advances working sources from one animation-frame clock (simulation). */
export function useIngestSimulation(
  enabled: boolean,
  setSources: React.Dispatch<React.SetStateAction<KnowledgeSource[]>>,
  announce: (message: string) => void,
) {
  useEffect(() => {
    if (!enabled) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(100, now - last);
      last = now;
      setSources((prev) => {
        if (!prev.some((s) => s.status !== "indexed" && s.status !== "failed")) {
          return prev;
        }
        return prev.map((s) => {
          if (s.status === "indexed" || s.status === "failed") return s;
          const step = stepIndex(s);
          // Embed is the long step; the rest move quickly.
          const rate = step === 2 ? dt / 9000 : dt / 1600;
          const progress = (s.progress ?? 0) + rate;
          if (progress < 1) return { ...s, progress };
          if (step >= 3) {
            announce(`${s.name} indexed and searchable.`);
            return { ...s, status: "indexed" as const, progress: 1 };
          }
          return { ...s, status: STEPS[step + 1]!.key, progress: 0 };
        });
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [enabled, setSources, announce]);
}

/** Orders candidates by similarity or reranker score and slices to top k. */
export function rankResults(
  list: RankedChunk[],
  rerank: boolean,
  topK: number,
): RankedChunk[] {
  const bySimilarity = [...list].sort((a, b) => b.similarity - a.similarity);
  const previousRank = new Map(bySimilarity.map((c, i) => [c.id, i + 1]));
  const ordered = rerank
    ? [...list].sort((a, b) => (b.relevance ?? 0) - (a.relevance ?? 0))
    : bySimilarity;
  return ordered.slice(0, topK).map((c, i) => ({
    ...c,
    rank: i + 1,
    previousRank: rerank ? previousRank.get(c.id) : undefined,
  }));
}

/** Built-in retriever over a provided corpus, or the sample corpus. */
export async function fetchCandidates(
  query: string,
  settings: RetrievalSettings,
  onQuery:
    | ((q: string, s: RetrievalSettings) => Promise<RetrievedChunk[]> | RetrievedChunk[])
    | undefined,
  chunks: KnowledgeChunk[] | undefined,
  indexedIds: Set<string>,
): Promise<RetrievedChunk[]> {
  if (onQuery) return onQuery(query, settings);
  await new Promise((resolve) => setTimeout(resolve, 650));
  if (!chunks) return retrieveSample(query, indexedIds);
  const terms = query.toLowerCase().split(/\s+/).filter((w) => w.length > 2);
  return chunks
    .filter((c) => indexedIds.has(c.sourceId))
    .map((c) => {
      const hits = terms.filter((t) => c.text.toLowerCase().includes(t)).length;
      return {
        id: c.id,
        sourceId: c.sourceId,
        text: c.text,
        location: c.location,
        similarity: terms.length
          ? Math.min(0.95, 0.35 + (hits / terms.length) * 0.55)
          : 0,
        relevance: hits / Math.max(1, terms.length),
      };
    })
    .filter((c) => c.similarity > 0.36)
    .sort((a, b) => b.similarity - a.similarity);
}

/** Builds a simulated source row from a dropped or picked file. */
export function fileToSource(file: File, id: string): KnowledgeSource {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  const supported = ["pdf", "docx", "md", "markdown", "txt"].includes(ext);
  return {
    id,
    name: file.name,
    kind: ext === "pdf" ? "pdf" : "file",
    pages: Math.max(1, Math.round(file.size / 42000)),
    chunks: Math.max(4, Math.round(file.size / 5200)),
    tokens: Math.max(900, Math.round(file.size / 4)),
    status: supported ? "parse" : "failed",
    progress: 0,
    failedStep: supported ? undefined : "parse",
    error: supported ? undefined : `Unsupported file type .${ext}`,
    retryable: supported ? undefined : false,
    note: "Uploaded just now",
  };
}
