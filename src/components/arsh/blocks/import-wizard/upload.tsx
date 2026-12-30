import { ArrowRight, Upload, X } from "lucide-react";
import { useRef, useState } from "react";
import { cn } from "./cn";
import { formatSize } from "./csv";
import { Footer, Heading, MUTED, PrimaryButton, SecondaryButton, STRONG_BORDER, TableGlyph } from "./parts";
import type { ParsedFile } from "./types";

export function UploadStep(props: {
  file: ParsedFile | null;
  error: string | null;
  onFile: (file: File) => void;
  onSample: () => void;
  onRemove: () => void;
  onNext: () => void;
}) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const { file } = props;
  return (
    <>
      <Heading title="Upload a file">CSV with headers, up to 5,000 rows.</Heading>
      {file ? (
        <div className="grid overflow-hidden rounded-[22px] border border-border">
          <div className="flex items-center gap-3 py-3 ps-4 pe-3">
            <TableGlyph size={20} className="shrink-0 text-success" />
            <div className="grid min-w-0 flex-1">
              <span className="truncate text-[13px] font-medium">
                <bdi dir="ltr">{file.name}</bdi>
              </span>
              <small className={cn("text-xs leading-[1.45]", MUTED)}>
                {file.rows.length} rows · {file.headers.length} columns · {formatSize(file.size)}
              </small>
            </div>
            <button
              type="button"
              aria-label="Remove file"
              onClick={props.onRemove}
              className="grid h-8 w-[42px] shrink-0 place-items-center rounded-[13px] border border-transparent text-secondary outline-none transition-colors hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-accent/40"
            >
              <X size={16} aria-hidden />
            </button>
          </div>
          <div className="overflow-hidden border-t border-border">
            <div className="overflow-auto" role="region" aria-label="File preview">
              <table className="w-max min-w-full border-collapse whitespace-nowrap">
                <thead>
                  <tr>
                    {file.headers.map((header, i) => (
                      <th
                        key={i}
                        className={cn("border-b border-border px-3 py-2 text-start text-xs leading-[1.45] font-medium", MUTED)}
                      >
                        <bdi dir="ltr">{header}</bdi>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {file.rows.slice(0, 5).map((row, r) => (
                    <tr key={r}>
                      {row.map((cell, c) => (
                        <td key={c} className="border-b border-border-subtle px-3 py-2 text-[13px]">
                          {cell.trim() === "" ? (
                            <span className={MUTED}>Empty</span>
                          ) : (
                            <bdi dir="ltr">{cell}</bdi>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className={cn("border-t border-border-subtle px-4 py-2 text-xs leading-[1.45]", MUTED)}>
              Showing {Math.min(5, file.rows.length)} of {file.rows.length} rows
            </p>
          </div>
        </div>
      ) : (
        <label
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            const dropped = e.dataTransfer.files[0];
            if (dropped) props.onFile(dropped);
          }}
          className={cn(
            "grid cursor-pointer place-items-center gap-1.5 rounded-[22px] border border-dashed bg-surface-muted px-5 py-10 text-center transition-colors focus-within:ring-2 focus-within:ring-accent/40",
            dragging ? "border-accent bg-accent-subtle" : STRONG_BORDER,
          )}
        >
          <Upload size={20} className="mb-2 text-accent dark:text-[color-mix(in_oklab,var(--accent)_62%,white)]" aria-hidden />
          <span className="text-sm leading-[1.45] font-medium">Drop a CSV file here</span>
          <span className="text-[13px] text-secondary">
            or <span className="text-foreground underline decoration-[color-mix(in_oklab,var(--border-strong)_65%,var(--surface))] underline-offset-[3px]">choose a file</span>
          </span>
          <input
            ref={inputRef}
            type="file"
            accept=".csv,text/csv"
            aria-label="Choose a CSV file"
            className="sr-only"
            onChange={(e) => {
              const chosen = e.target.files?.[0];
              if (chosen) props.onFile(chosen);
              e.target.value = "";
            }}
          />
        </label>
      )}
      {props.error && (
        <p role="alert" className="text-[13px] text-danger">{props.error}</p>
      )}
      <Footer className="@max-[560px]:flex-col @max-[560px]:[&>button]:flex-none">
        {!file && (
          <SecondaryButton onClick={props.onSample}>
            <TableGlyph size={16} /> Use sample file
          </SecondaryButton>
        )}
        <PrimaryButton disabled={!file} onClick={props.onNext} className="ms-auto @max-[560px]:ms-0">
          Map columns <ArrowRight size={16} className="rtl:-scale-x-100" aria-hidden />
        </PrimaryButton>
      </Footer>
    </>
  );
}
