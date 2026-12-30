import { AlertCircle, LoaderCircle } from "lucide-react";
import { Dot, Segmented } from "./parts";
import { AddSourceMenu, SettingsPopover } from "./settings";
import type { RetrievalSettings, SourceKind } from "./types";

export function KnowledgeHeader({
  title,
  sourceCount,
  indexedChunks,
  modelName,
  settings,
  onSettingsChange,
  models,
  dirty,
  onReindex,
  onAdd,
  onUploadClick,
  onFiles,
  fileInputRef,
  view,
  onViewChange,
  workingCount,
  failedCount,
}: {
  title: string;
  sourceCount: number;
  indexedChunks: number;
  modelName: string;
  settings: RetrievalSettings;
  onSettingsChange: (s: RetrievalSettings) => void;
  models: { value: string; label: string }[];
  dirty: boolean;
  onReindex: () => void;
  onAdd: (kind: SourceKind) => void;
  onUploadClick: () => void;
  onFiles: (files: File[]) => void;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  view: "sources" | "retrieval";
  onViewChange: (v: "sources" | "retrieval") => void;
  workingCount: number;
  failedCount: number;
}) {
  return (
    <>
  <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3 px-5 pt-[18px] @max-[440px]:px-4">
    <div className="min-w-0 ps-[2px] @max-[440px]:ps-0">
      <h2 className="font-[family-name:var(--font-display)] text-[15px] leading-[16.5px] font-medium tracking-[-0.45px]">
        {title}
      </h2>
      <p dir="ltr" className="mt-[2px] flex items-center text-xs leading-[17.4px] tracking-[-0.07px] text-muted tabular-nums">
        <span>{sourceCount} sources</span>
        <Dot />
        <span>{indexedChunks} chunks</span>
        <span className="flex items-center @max-[440px]:hidden">
          <Dot />
          <span>{modelName}</span>
        </span>
      </p>
    </div>
    <div className="flex items-center gap-2 @max-[440px]:basis-full">
      <SettingsPopover
        settings={settings}
        onChange={onSettingsChange}
        models={models}
        dirty={dirty}
        onReindex={onReindex}
      />
      <AddSourceMenu
        onAdd={onAdd}
        onUpload={onUploadClick}
      />
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept=".pdf,.docx,.md,.markdown,.txt"
        className="sr-only"
        aria-label="Upload files"
        onChange={(e) => {
          onFiles([...(e.target.files ?? [])]);
          e.target.value = "";
        }}
      />
    </div>
  </div>
  <div className="flex items-center justify-between gap-3 border-b border-border-subtle px-5 pt-4 pb-[13px] @max-[440px]:px-4 @max-[440px]:pb-3">
    <Segmented view={view} count={sourceCount} onChange={onViewChange} />
    <p className="flex items-center gap-1.5 text-xs leading-[17.4px] tracking-[-0.07px] text-muted @max-[440px]:hidden">
      {workingCount > 0 ? (
        <>
          <LoaderCircle size={14} className="animate-spin" aria-hidden />
          <span dir="ltr">{workingCount} indexing</span>
        </>
      ) : failedCount > 0 ? (
        <>
          <AlertCircle size={14} className="text-danger" aria-hidden />
          <span dir="ltr">{failedCount} failed</span>
        </>
      ) : (
        <span dir="ltr">All sources indexed</span>
      )}
    </p>
  </div>
    </>
  );
}
