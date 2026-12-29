import { FileText } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { GitHubLogo } from "./brand-icons";
import { cn } from "./cn";
import { DrawnCheck, DiffStat, PrimaryButton } from "./parts";
import type { AgentRunLabels, PullRequest, RunResult } from "./types";

function StreamedSummary({ text }: { text: string }) {
  const chunks = useMemo(() => {
    const words = text.split(" ");
    const out: string[] = [];
    for (let i = 0; i < words.length; i += 4) out.push(words.slice(i, i + 4).join(" "));
    return out;
  }, [text]);
  const [shown, setShown] = useState(0);
  useEffect(() => {
    setShown(0);
    const id = setInterval(
      () => setShown((n) => (n >= chunks.length ? n : n + 1)),
      34,
    );
    return () => clearInterval(id);
  }, [chunks]);
  return (
    <p className="text-[13px] leading-5 text-foreground" dir="auto">
      {chunks.map((chunk, i) => (
        <span
          key={i}
          className={cn("transition-opacity duration-150", i < shown ? "opacity-100" : "opacity-0")}
        >
          {chunk}
          {i < chunks.length - 1 ? " " : ""}
        </span>
      ))}
    </p>
  );
}

export function RunResultView({
  result,
  labels,
  onOpenPullRequest,
  announce,
}: {
  result: RunResult;
  labels: AgentRunLabels;
  onOpenPullRequest?: () => Promise<PullRequest | void> | PullRequest | void;
  announce: (msg: string) => void;
}) {
  const [pr, setPr] = useState<"idle" | "opening" | "opened" | "failed">("idle");
  const [prNumber, setPrNumber] = useState(482);
  const busy = useRef(false);
  const totals = result.files.reduce(
    (a, f) => ({ additions: a.additions + f.additions, deletions: a.deletions + f.deletions }),
    { additions: 0, deletions: 0 },
  );

  const open = async () => {
    if (busy.current || pr === "opened") return;
    busy.current = true;
    setPr("opening");
    try {
      if (onOpenPullRequest) {
        const res = await onOpenPullRequest();
        if (res?.number) setPrNumber(res.number);
        setPr("opened");
        announce(labels.pullRequestOpened(res?.number ?? prNumber));
      } else {
        await new Promise((r) => setTimeout(r, 900));
        setPr("opened");
        announce(labels.simulatedPullRequest(482));
      }
    } catch {
      setPr("failed");
      announce(labels.pullRequestFailed);
    } finally {
      busy.current = false;
    }
  };

  const prLabel =
    pr === "opening"
      ? labels.opening
      : pr === "opened"
        ? labels.pullRequestOpened(prNumber)
        : labels.openPullRequest;

  return (
    <div className="px-4 pt-3 pb-5">
      <StreamedSummary text={result.summary} />
      <div className="mt-4 flex items-center justify-between">
        <p className="text-[13px] leading-5 text-secondary" dir="auto">
          {labels.filesChanged(result.files.length)}
        </p>
        <DiffStat {...totals} labels={labels} />
      </div>
      <div className="mt-2 overflow-hidden rounded-[10px] border border-border">
        {result.files.map((file, i) => (
          <div
            key={file.path}
            className={cn(
              "flex h-10 items-center gap-2.5 px-3.5",
              i > 0 && "border-t border-border-subtle",
            )}
          >
            <FileText className="size-4 shrink-0 text-muted" aria-hidden />
            <bdi dir="ltr" className="min-w-0 flex-1 truncate font-mono text-xs text-foreground">
              {file.path}
            </bdi>
            <DiffStat
              additions={file.additions}
              deletions={file.deletions}
              labels={labels}
              blocks
            />
          </div>
        ))}
      </div>
      <div className="mt-3.5 flex flex-wrap items-center gap-x-5 gap-y-1.5">
        {result.tests && (
          <span className="inline-flex items-center gap-1.5 text-[13px] text-secondary">
            <DrawnCheck />
            <bdi dir="ltr">{labels.testsPassed(result.tests.passed, result.tests.total)}</bdi>
          </span>
        )}
        {result.checks?.map((check) => (
          <span key={check} className="inline-flex items-center gap-1.5 text-[13px] text-secondary">
            <DrawnCheck />
            <bdi dir="ltr">{check}</bdi>
          </span>
        ))}
      </div>
      <PrimaryButton onClick={open} disabled={pr === "opening" || pr === "opened"} className="mt-4">
        <GitHubLogo size={15} className="[&_path]:fill-current" />
        <span className="grid">
          {[labels.openPullRequest, labels.opening, labels.pullRequestOpened(prNumber)].map(
            (text) => (
              <span
                key={text}
                aria-hidden={text !== prLabel}
                className={cn(
                  "col-start-1 row-start-1 whitespace-nowrap transition-opacity duration-150",
                  text === prLabel ? "opacity-100" : "opacity-0",
                )}
              >
                {text}
              </span>
            ),
          )}
        </span>
      </PrimaryButton>
      {pr === "failed" && (
        <p role="alert" className="mt-2 text-[13px] text-[var(--tone-rose)]">
          {labels.pullRequestFailed}
        </p>
      )}
    </div>
  );
}
