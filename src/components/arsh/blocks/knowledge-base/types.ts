export type SourceKind = "pdf" | "notion" | "drive" | "web" | "file";
export type SourceStatus =
  | "queued"
  | "parse"
  | "chunk"
  | "embed"
  | "index"
  | "indexed"
  | "failed";
export type IngestStep = "parse" | "chunk" | "embed" | "index";

export interface KnowledgeSource {
  id: string;
  name: string;
  kind: SourceKind;
  pages: number;
  chunks: number;
  tokens: number;
  status: SourceStatus;
  /** 0 to 1 within the current step. */
  progress?: number;
  failedStep?: IngestStep;
  error?: string;
  note?: string;
  /** False when the failure cannot be retried, e.g. an unsupported type. */
  retryable?: boolean;
}

export interface KnowledgeChunk {
  id: string;
  sourceId: string;
  index: number;
  location?: string;
  text: string;
  overview?: boolean;
}

export interface RetrievedChunk {
  id: string;
  sourceId: string;
  text: string;
  location?: string;
  similarity: number;
  relevance?: number;
  before?: string;
  after?: string;
}

export interface RetrievalSettings {
  chunkSize: number;
  overlap: number;
  topK: number;
  hybrid: boolean;
  rerank: boolean;
  embeddingModel: string;
}

export interface KnowledgeBaseProps {
  title?: string;
  sources?: KnowledgeSource[];
  chunks?: KnowledgeChunk[];
  settings?: RetrievalSettings;
  defaultSettings?: Partial<RetrievalSettings>;
  onSettingsChange?: (settings: RetrievalSettings) => void;
  embeddingModels?: { value: string; label: string }[];
  suggestions?: string[];
  onQuery?: (
    query: string,
    settings: RetrievalSettings,
  ) => Promise<RetrievedChunk[]> | RetrievedChunk[];
  onAddSource?: (request: { kind: SourceKind; file?: File }) => void;
  onRetrySource?: (id: string) => void;
  onRemoveSource?: (id: string) => void;
  onReindex?: (settings: RetrievalSettings) => void;
  defaultView?: "sources" | "retrieval";
  className?: string;
}

export const DEFAULT_SETTINGS: RetrievalSettings = {
  chunkSize: 512,
  overlap: 64,
  topK: 4,
  hybrid: true,
  rerank: false,
  embeddingModel: "general-v2",
};

export const DEFAULT_MODELS = [
  { value: "general-v2", label: "General embed v2, 1,024 dims" },
  { value: "general-v1", label: "General embed v1, 768 dims" },
  { value: "multilingual-v2", label: "Multilingual embed v2, 1,024 dims" },
  { value: "code-v1", label: "Code embed v1, 512 dims" },
];
