import { useCallback, useMemo, useRef, useState } from "react";
import { cn } from "./cn";
import { ADD_TEMPLATES, SAMPLE_SOURCES, SAMPLE_SUGGESTIONS } from "./data";
import { fetchCandidates, fileToSource, rankResults, useIngestSimulation } from "./logic";
import { KnowledgeHeader } from "./header";
import { RetrievalView, type RankedChunk } from "./retrieval";
import { SourcesView } from "./sources";
import {
  DEFAULT_MODELS,
  DEFAULT_SETTINGS,
  type KnowledgeBaseProps,
  type KnowledgeSource,
  type RetrievalSettings,
  type SourceKind,
} from "./types";

let uid = 0;
const nextId = () => `source-${++uid}`;

export function KnowledgeBase({
  title = "Support knowledge base",
  sources: sourcesProp,
  chunks: chunksProp,
  settings: settingsProp,
  defaultSettings,
  onSettingsChange,
  embeddingModels = DEFAULT_MODELS,
  suggestions: suggestionsProp,
  onQuery,
  onAddSource,
  onRetrySource,
  onRemoveSource,
  onReindex,
  defaultView = "sources",
  className,
}: KnowledgeBaseProps) {
  const simulated = sourcesProp === undefined;
  const [simSources, setSimSources] = useState<KnowledgeSource[]>(() =>
    SAMPLE_SOURCES.map((s) => ({ ...s })));
  const sources = sourcesProp ?? simSources;
  const [view, setView] = useState(defaultView);
  const [internalSettings, setInternalSettings] = useState<RetrievalSettings>({
    ...DEFAULT_SETTINGS,
    ...defaultSettings,
  });
  const settings = settingsProp ?? internalSettings;
  const [applied, setApplied] = useState<RetrievalSettings>(settings);
  const [query, setQuery] = useState("");
  const [candidates, setCandidates] = useState<RankedChunk[] | null>(null);
  const [candidateCount, setCandidateCount] = useState(0);
  const [elapsedMs, setElapsedMs] = useState<number | null>(null);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const searchSeq = useRef(0);

  const updateSettings = useCallback(
    (next: RetrievalSettings) => {
      if (!settingsProp) setInternalSettings(next);
      onSettingsChange?.(next);
    },
    [settingsProp, onSettingsChange],
  );

  useIngestSimulation(simulated, setSimSources, setAnnouncement);

  const indexed = sources.filter((s) => s.status === "indexed");
  const working = sources.filter((s) => s.status !== "indexed" && s.status !== "failed");
  const failed = sources.filter((s) => s.status === "failed");
  const indexedChunks = indexed.reduce((n, s) => n + s.chunks, 0);
  const sourcesById = useMemo(() => new Map(sources.map((s) => [s.id, s])), [sources]);
  const modelLabel =
    embeddingModels.find((m) => m.value === settings.embeddingModel)?.label ??
    settings.embeddingModel;
  const dirty =
    settings.chunkSize !== applied.chunkSize ||
    settings.overlap !== applied.overlap ||
    settings.embeddingModel !== applied.embeddingModel;

  const runSearch = useCallback(
    async (q: string, current: RetrievalSettings) => {
      const seq = ++searchSeq.current;
      setSearching(true);
      setSearchError(null);
      const started = performance.now();
      try {
        const found = await fetchCandidates(
          q,
          current,
          onQuery,
          chunksProp,
          new Set(indexed.map((src) => src.id)),
        );
        if (seq !== searchSeq.current) return;
        const withRank: RankedChunk[] = found.map((c, i) => ({ ...c, rank: i + 1 }));
        setCandidates(withRank);
        setCandidateCount(found.length);
        setElapsedMs(Math.max(120, Math.round(performance.now() - started)));
        setAnnouncement(
          `${Math.min(current.topK, found.length)} chunks retrieved in ${Math.round(performance.now() - started)} milliseconds.`,
        );
      } catch (err) {
        if (seq !== searchSeq.current) return;
        setCandidates(null);
        setSearchError(
          err instanceof Error ? err.message : "The retriever did not respond",
        );
      } finally {
        if (seq === searchSeq.current) setSearching(false);
      }
    },
    [onQuery, chunksProp, sources],
  );

  const results = useMemo(
    () => (candidates ? rankResults(candidates, settings.rerank, settings.topK) : null),
    [candidates, settings.rerank, settings.topK],
  );

  const addSimSource = (source: KnowledgeSource) => setSimSources((p) => [source, ...p]);

  const handleAdd = (kind: SourceKind) => {
    onAddSource?.({ kind });
    if (!simulated || kind === "file") return;
    const template = ADD_TEMPLATES[kind];
    addSimSource({ ...template, id: nextId(), status: "parse", progress: 0 });
    setAnnouncement(`${template.name} added and indexing.`);
  };

  const handleFiles = (files: File[]) => {
    for (const file of files) {
      onAddSource?.({ kind: "file", file });
      if (!simulated) continue;
      const source = fileToSource(file, nextId());
      const supported = source.status !== "failed";
      addSimSource(source);
      setAnnouncement(
        supported
          ? `${file.name} added. Demo files stay in your browser.`
          : `${file.name} could not be indexed. Unsupported file type.`,
      );
    }
  };

  const handleRetry = (id: string) => {
    onRetrySource?.(id);
    if (!simulated) return;
    setSimSources((prev) =>
      prev.map((s) =>
        s.id === id
          ? {
              ...s,
              status: s.failedStep ?? "embed",
              error: undefined,
              note: s.note ?? "Synced just now",
            }
          : s,
      ),
    );
  };

  const handleRemove = (id: string) => {
    onRemoveSource?.(id);
    if (simulated) setSimSources((prev) => prev.filter((s) => s.id !== id));
  };

  const handleReindex = () => {
    onReindex?.(settings);
    setApplied(settings);
    if (!simulated) return;
    setSimSources((prev) =>
      prev.map((s) =>
        s.status === "indexed" ? { ...s, status: "chunk" as const, progress: 0 } : s,
      ),
    );
    setAnnouncement("Re-indexing sources with the new chunking settings.");
  };

  const suggestions = suggestionsProp
    ? suggestionsProp.map((question) => ({ question, sourceId: "" }))
    : SAMPLE_SUGGESTIONS;

  return (
    <section
      aria-label={title}
      className={cn(
        "@container w-full overflow-hidden rounded-3xl border border-border bg-surface font-[family-name:var(--font-body)] text-foreground antialiased",
        className,
      )}
    >
      <KnowledgeHeader
        title={title}
        sourceCount={sources.length}
        indexedChunks={indexedChunks}
        modelName={modelLabel.split(",")[0] ?? ""}
        settings={settings}
        onSettingsChange={updateSettings}
        models={embeddingModels}
        dirty={dirty}
        onReindex={handleReindex}
        onAdd={handleAdd}
        onUploadClick={() => fileInputRef.current?.click()}
        onFiles={handleFiles}
        fileInputRef={fileInputRef}
        view={view}
        onViewChange={setView}
        workingCount={working.length}
        failedCount={failed.length}
      />
      <div className="min-h-[453px]">
        {view === "sources" ? (
          <SourcesView
            sources={sources}
            onRetry={handleRetry}
            onRemove={handleRemove}
            onFiles={handleFiles}
          />
        ) : (
          <RetrievalView
            query={query}
            setQuery={setQuery}
            onSearch={(q) => void runSearch(q, settings)}
            searching={searching}
            error={searchError}
            results={results}
            candidateCount={candidateCount}
            elapsedMs={elapsedMs}
            sourcesById={sourcesById}
            indexedCount={indexed.length}
            indexedChunks={indexedChunks}
            suggestions={suggestions}
            rerank={settings.rerank}
            setRerank={(v) => {
              updateSettings({ ...settings, rerank: v });
              setAnnouncement(
                v ? "Results reordered by the reranker." : "Results ordered by similarity.",
              );
            }}
            overlap={settings.overlap}
          />
        )}
      </div>
      <p role="status" aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </section>
  );
}
