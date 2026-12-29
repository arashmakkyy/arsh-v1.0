import { CircleAlert } from "lucide-react";
import { ChunkedText, PointsList } from "./parts";
import type { TldrArticle, TldrLabels, TldrMode } from "./types";
import type { TldrView } from "./use-tldr";

export function FullArticle({
  article,
  highlightId,
  paragraphRefs,
}: {
  article: TldrArticle;
  highlightId: string | null;
  paragraphRefs: React.RefObject<Map<string, HTMLParagraphElement>>;
}) {
  return (
    <div className="grid gap-1">
      {article.paragraphs.map((paragraph) => (
        <p
          key={paragraph.id}
          ref={(element) => {
            if (element) paragraphRefs.current.set(paragraph.id, element);
            else paragraphRefs.current.delete(paragraph.id);
          }}
          tabIndex={-1}
          className="-mx-2.5 rounded-[12px] px-2.5 py-1 text-[13px] leading-[19px] tracking-[-0.012em] outline-none transition-colors duration-700"
          style={{
            ...(highlightId === paragraph.id
              ? {
                  background: "color-mix(in oklab, var(--accent) 14%, transparent)",
                  transitionDuration: "160ms",
                }
              : {}),
            ...(/^\s*[A-Za-z]/.test(paragraph.text)
              ? { textAlign: "left" as const }
              : {}),
          }}
        >
          <bdi dir="auto">{paragraph.text}</bdi>
        </p>
      ))}
    </div>
  );
}

export function ResultBody({
  view,
  mode,
  article,
  labels,
  simulated,
  onJump,
}: {
  view: TldrView;
  mode: TldrMode;
  article: TldrArticle;
  labels: TldrLabels;
  simulated: boolean;
  onJump: (paragraphId: string) => void;
}) {
  const settled = view.status === "done" || view.status === "stopped";
  if (view.status === "failed") {
    return (
      <div role="alert" className="flex gap-3">
        <CircleAlert className="mt-[2px] size-4 shrink-0 text-tone-rose" />
        <div>
          <p className="font-medium leading-[19px] tracking-[-0.012em]">{labels.errorTitle}</p>
          <p className="mt-0.5 text-[12px] leading-4 text-secondary">
            <bdi dir="auto">
              {view.error}
              {simulated ? ` ${labels.simulatedNote}` : ""}
            </bdi>
          </p>
        </div>
      </div>
    );
  }
  if (mode === "points" && view.points.length > 0) {
    return <PointsList view={view} article={article} labels={labels} onJump={onJump} />;
  }
  if (view.text) {
    if (!settled) {
      return (
        <p className="whitespace-pre-wrap text-[13px] leading-[19px] tracking-[-0.012em]" style={/^\s*[A-Za-z]/.test(view.text) ? { textAlign: "left" } : undefined}>
          <bdi dir="auto">
            <ChunkedText chunks={view.chunks} text={view.text} plain={false} />
          </bdi>
        </p>
      );
    }
    return (
      <div className="grid gap-3 text-[13px] leading-[19px] tracking-[-0.012em]">
        {view.text.split("\n\n").map((paragraph, index) => (
          <p key={index} style={/^\s*[A-Za-z]/.test(paragraph) ? { textAlign: "left" } : undefined}>
            <bdi dir="auto">{paragraph}</bdi>
          </p>
        ))}
      </div>
    );
  }
  return (
    <p className="animate-pulse text-[13px] leading-[19px] tracking-[-0.012em] text-muted">
      {labels.thinking}…
    </p>
  );
}
