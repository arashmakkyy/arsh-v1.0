import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";
import type { AiWorkflowLabels, WorkflowOutput } from "./types";

/** Streams text in five-word chunks; layout is reserved from the first frame. */
export function StreamText({ text }: { text: string }) {
  const reduced = useReducedMotion();
  const words = text.split(" ");
  const chunks: string[] = [];
  for (let i = 0; i < words.length; i += 5) chunks.push(words.slice(i, i + 5).join(" "));
  const [shown, setShown] = useState(reduced ? chunks.length : 0);
  useEffect(() => {
    if (reduced) { setShown(chunks.length); return; }
    setShown(0);
    const timer = setInterval(() => {
      setShown((n) => {
        if (n >= chunks.length) { clearInterval(timer); return n; }
        return n + 1;
      });
    }, 34);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, reduced]);
  return (
    <span>
      {chunks.map((chunk, i) => (
        <span key={i} className="transition-opacity duration-150" style={{ opacity: i < shown ? 1 : 0 }}>
          {chunk}{i < chunks.length - 1 ? " " : ""}
        </span>
      ))}
    </span>
  );
}

export function OutputPreview({ output, labels }: { output: WorkflowOutput; labels: AiWorkflowLabels }) {
  const base = "text-[12px] leading-[18px] text-secondary";
  switch (output.type) {
    case "email":
      return (
        <div className={base}>
          <p className="flex min-w-0 items-baseline gap-2">
            <span className="shrink-0 font-medium text-foreground">{output.from}</span>
            {output.address ? <span className="truncate text-muted"><bdi>{output.address}</bdi></span> : null}
          </p>
          <p className="truncate text-foreground"><bdi>{output.subject}</bdi></p>
          <p className="truncate"><bdi>{output.preview}</bdi></p>
        </div>
      );
    case "label":
      return (
        <div className={base}>
          <p className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-danger/30 bg-danger/10 px-2 py-[2px] text-[12px] font-medium leading-4 text-danger">
              {output.label}
            </span>
            {output.confidence != null ? (
              <span className="font-mono text-[11px] text-muted">
                {output.confidence.toFixed(2)} {labels.confidence}
              </span>
            ) : null}
          </p>
          {output.reason ? <p className="mt-1"><bdi><StreamText text={output.reason} /></bdi></p> : null}
        </div>
      );
    case "route":
      return output.note ? <p className={base}>{output.note}</p> : null;
    case "message":
      return (
        <div className={base}>
          <p className="flex min-w-0 items-baseline gap-2">
            <span className="shrink-0 font-medium text-foreground">{output.author}</span>
            <span className="shrink-0 text-muted"><bdi>{output.channel}</bdi></span>
            <span className="shrink-0 text-muted">{labels.now}</span>
          </p>
          <p className="line-clamp-2"><bdi>{output.text}</bdi></p>
        </div>
      );
    case "record":
      return (
        <div className={base}>
          <p className="flex min-w-0 items-baseline gap-2">
            <span className="shrink-0 text-muted"><bdi>{output.id}</bdi></span>
            <span className="truncate text-foreground"><bdi>{output.title}</bdi></span>
          </p>
          {output.meta ? <p className="text-muted"><bdi>{output.meta}</bdi></p> : null}
        </div>
      );
    case "text":
      return <p className={base}><bdi><StreamText text={output.text} /></bdi></p>;
  }
}
