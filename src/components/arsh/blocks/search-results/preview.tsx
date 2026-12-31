import { useState, type ReactNode } from "react";
import { Check, Download, Link2 } from "lucide-react";
import { Highlight, Orb } from "./parts";
import type { SearchResult } from "./data";
import { longDay, matchCount, relativeDay } from "./search";

function MetaRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 border-t border-border py-[11px]">
      <span className="text-[13px] leading-[1.4] text-muted">{label}</span>
      <span className="flex items-center gap-2 text-end text-[13px] leading-[1.4] font-medium text-foreground">
        {children}
      </span>
    </div>
  );
}

export function Preview({
  result,
  terms,
  teamLabel,
  today,
  onOpen,
}: {
  result: SearchResult;
  terms: string[];
  teamLabel: string;
  today: string;
  onOpen?: (result: SearchResult) => void;
}) {
  const [copied, setCopied] = useState(false);
  const [done, setDone] = useState(false);

  const primary =
    result.kind === "doc" ? "Open doc" : result.kind === "person" ? "View profile" : "Download";
  const meta =
    result.kind === "doc"
      ? `Doc in ${result.path}`
      : result.kind === "person"
        ? result.role
        : `${result.ext}, ${result.pages ? `${result.pages} pages, ` : ""}${result.size}, ${teamLabel}`;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${location.origin}${location.pathname}#${result.id}`);
    } catch {
      /* clipboard unavailable; still show feedback */
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="flex flex-col">
      <h3 className="text-[17px] leading-[1.35] font-semibold text-foreground">
        <bdi>
          <Highlight text={result.title} terms={terms} />
        </bdi>
      </h3>
      <p className="mt-0.5 text-[12px] leading-[1.4] text-muted">
        <bdi>{meta}</bdi>
      </p>

      {result.kind === "person" && (
        <div className="mt-4 flex items-center gap-3">
          <Orb person={result.person} size={44} />
          <div className="min-w-0">
            <p className="truncate text-[13px] leading-[1.4] font-medium text-foreground">
              <bdi>{result.email}</bdi>
            </p>
            <p className="text-[12px] leading-[1.4] text-muted">{result.location}</p>
          </div>
        </div>
      )}

      <div className="mt-4 flex flex-col gap-3 text-[13px] leading-[1.5] text-secondary">
        {(result.kind === "doc" ? result.body : [result.snippet]).map((para, i) => (
          <p key={i}>
            <bdi>
              <Highlight text={para} terms={terms} />
            </bdi>
          </p>
        ))}
      </div>

      <dl className="mt-5">
        <MetaRow label="Matches">
          <span className="tabular-nums">{matchCount(result, terms)}</span>
        </MetaRow>
        <MetaRow label="Team">{teamLabel}</MetaRow>
        {result.kind === "doc" && (
          <>
            <MetaRow label="Author">
              <Orb person={result.author} size={20} />
              <bdi>{result.author.name}</bdi>
            </MetaRow>
            <MetaRow label="Length">{result.readMinutes} min read</MetaRow>
            <MetaRow label="Last edited">
              <span>
                {longDay(result.updated)},{" "}
                <span className="font-normal text-muted">{relativeDay(result.updated, today)}</span>
              </span>
            </MetaRow>
          </>
        )}
        {result.kind === "file" && (
          <>
            <MetaRow label="Owner">
              <Orb person={result.owner} size={20} />
              <bdi>{result.owner.name}</bdi>
            </MetaRow>
            <MetaRow label="Size">{result.size}</MetaRow>
            {result.pages ? <MetaRow label="Pages">{result.pages}</MetaRow> : null}
            <MetaRow label="Uploaded">
              <span>
                {longDay(result.updated)},{" "}
                <span className="font-normal text-muted">{relativeDay(result.updated, today)}</span>
              </span>
            </MetaRow>
          </>
        )}
        {result.kind === "person" && (
          <>
            <MetaRow label="Email">
              <bdi>{result.email}</bdi>
            </MetaRow>
            <MetaRow label="Location">{result.location}</MetaRow>
            <MetaRow label="Owns">
              <span className="font-normal text-secondary">{result.owns.join(", ")}</span>
            </MetaRow>
          </>
        )}
      </dl>

      <div className="mt-5 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            setDone(true);
            onOpen?.(result);
            setTimeout(() => setDone(false), 1600);
          }}
          className="flex h-9 items-center gap-2 rounded-[12px] bg-control-on px-4 text-[13px] leading-[1.4] font-medium text-control-glyph outline-none focus-visible:ring-2 focus-visible:ring-focus"
        >
          {done ? (
            <Check className="size-4" strokeWidth={1.5} aria-hidden />
          ) : result.kind === "file" ? (
            <Download className="size-4" strokeWidth={1.5} aria-hidden />
          ) : null}
          {done ? "Done" : primary}
        </button>
        <button
          type="button"
          onClick={copyLink}
          className="flex h-9 items-center gap-2 rounded-[12px] border border-border bg-surface px-4 text-[13px] leading-[1.4] font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus"
        >
          {copied ? (
            <Check className="size-4" strokeWidth={1.5} aria-hidden />
          ) : (
            <Link2 className="size-4" strokeWidth={1.5} aria-hidden />
          )}
          {copied ? "Copied" : "Copy link"}
        </button>
      </div>
    </div>
  );
}
