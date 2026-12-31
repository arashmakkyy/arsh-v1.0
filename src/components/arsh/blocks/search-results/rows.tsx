import { SearchX, X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "./cn";
import { FigmaLogo } from "./brand-icons";
import { motionTokens, pickTransition } from "./motion";
import { Highlight, Orb } from "./parts";
import type { SearchResult } from "./data";
import { relativeDay } from "./search";

/** Rounded kind glyphs (curved outer sides), stroke 1.6. */
const DOC_PATHS = [
  "M8 18H16", "M8 14H16", "M8 10H10",
  "M13 2.5V3C13 5.82843 13 7.24264 13.8787 8.12132C14.7574 9 16.1716 9 19 9H19.5M20 10.6569V14C20 17.7712 20 19.6569 18.8284 20.8284C17.6569 22 15.7712 22 12 22C8.22876 22 6.34315 22 5.17157 20.8284C4 19.6569 4 17.7712 4 14V9.45584C4 6.21082 4 4.58831 4.88607 3.48933C5.06508 3.26731 5.26731 3.06508 5.48933 2.88607C6.58831 2 8.21082 2 11.4558 2C12.1614 2 12.5141 2 12.8372 2.11401C12.9044 2.13772 12.9702 2.165 13.0345 2.19575C13.3436 2.34355 13.593 2.593 14.0919 3.09188L18.8284 7.82843C19.4065 8.40649 19.6955 8.69552 19.8478 9.06306C20 9.4306 20 9.83935 20 10.6569Z",
];
const SHEET_PATHS = [
  "M3.89124 20.1088C2.5 18.7175 2.5 16.4783 2.5 12C2.5 7.52166 2.5 5.28249 3.89124 3.89124C5.28248 2.5 7.52166 2.5 12 2.5C16.4783 2.5 18.7175 2.5 20.1088 3.89124C21.5 5.28248 21.5 7.52166 21.5 12C21.5 16.4783 21.5 18.7175 20.1088 20.1088C18.7175 21.5 16.4783 21.5 12 21.5C7.52166 21.5 5.28249 21.5 3.89124 20.1088Z",
  "M2.5 9L21.5 9", "M16 21.5L16 2.5", "M8 21.4998L8 2.49976",
];
const VIDEO_PATHS = [
  "M19 14.0052V10.6606C19 9.84276 19 9.43383 18.8478 9.06613C18.6955 8.69843 18.4065 8.40927 17.8284 7.83096L13.0919 3.09236C12.593 2.59325 12.3436 2.3437 12.0345 2.19583C11.9702 2.16508 11.9044 2.13778 11.8372 2.11406C11.5141 2 11.1614 2 10.4558 2C7.21082 2 5.58831 2 4.48933 2.88646C4.26731 3.06554 4.06508 3.26787 3.88607 3.48998C3 4.58943 3 6.21265 3 9.45908V14.0052C3 17.7781 3 19.6645 4.17157 20.8366C5.11466 21.7801 6.52043 21.9641 9 22M12 2.50022V3.00043C12 5.83009 12 7.24492 12.8787 8.12398C13.7574 9.00304 15.1716 9.00304 18 9.00304H18.5",
  "M18 19.5L19.4453 20.4635C20.1297 20.9198 20.4719 21.1479 20.7359 21.0066C21 20.8653 21 20.454 21 19.6315V18.3685C21 17.546 21 17.1347 20.7359 16.9934C20.4719 16.8521 20.1297 17.0802 19.4453 17.5365L18 18.5M18 19.5V18.5M18 19.5C18 20.4346 18 20.9019 17.799 21.25C17.6674 21.478 17.478 21.6674 17.25 21.799C16.9019 22 16.4346 22 15.5 22H15C13.5858 22 12.8787 22 12.4393 21.5607C12 21.1213 12 20.4142 12 19C12 17.5858 12 16.8787 12.4393 16.4393C12.8787 16 13.5858 16 15 16H15.5C16.4346 16 16.9019 16 17.25 16.201C17.478 16.3326 17.6674 16.522 17.799 16.75C18 17.0981 18 17.5654 18 18.5",
];

function RowIcon({ result }: { result: SearchResult }) {
  if (result.kind === "person") return <Orb person={result.person} size={40} />;
  const cls = "size-5 text-secondary";
  if (result.kind === "file" && result.ext === "Figma")
    return (
      <span className="flex h-10 w-10 items-start justify-center pt-[9.5px]">
        <FigmaLogo size={21} />
      </span>
    );
  const paths =
    result.kind === "file" && result.ext === "Spreadsheet"
      ? SHEET_PATHS
      : result.kind === "file" && result.ext === "Video"
        ? VIDEO_PATHS
        : DOC_PATHS;
  return (
    <span className="flex h-10 w-10 items-start justify-center pt-[10px]">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6}
        strokeLinecap="round" strokeLinejoin="round" className={cls} aria-hidden>
        {paths.map((d) => (
          <path key={d} d={d} />
        ))}
      </svg>
    </span>
  );
}

export function ResultRow({
  result,
  terms,
  teamLabel,
  today,
  active,
  id,
  onActivate,
  onOpen,
}: {
  result: SearchResult;
  terms: string[];
  teamLabel: string;
  today: string;
  active: boolean;
  id: string;
  onActivate: () => void;
  onOpen: () => void;
}) {
  const reduced = useReducedMotion();
  const meta =
    result.kind === "doc"
      ? `Doc in ${result.path}`
      : result.kind === "person"
        ? result.role
        : `${result.ext}, ${result.pages ? `${result.pages} pages, ` : ""}${result.size}, ${teamLabel}`;
  const actor =
    result.kind === "doc" ? result.author : result.kind === "file" ? result.owner : null;

  return (
    <li
      id={id}
      role="option"
      aria-selected={active}
      onMouseEnter={onActivate}
      onClick={onOpen}
      className="relative flex cursor-pointer gap-3 rounded-[22px] p-3 @min-[680px]:gap-4 @min-[680px]:px-4 @min-[680px]:py-[14px]"
    >
      {active && (
        <motion.span
          layoutId="search-cursor"
          transition={pickTransition(reduced, motionTokens.spring.responsive)}
          className="absolute inset-0 rounded-[22px] bg-surface-muted"
          aria-hidden
        />
      )}
      <span className="relative shrink-0">
        <RowIcon result={result} />
      </span>
      <span className="relative flex min-w-0 flex-1 flex-col gap-[2px]">
        <span className="line-clamp-2 text-[15px] leading-[1.4] font-medium text-foreground">
          <bdi>
            <Highlight text={result.title} terms={terms} />
          </bdi>
        </span>
        <span className="truncate text-[12px] leading-[1.4] text-muted">
          <bdi>{meta}</bdi>
        </span>
        <span className="mt-1 line-clamp-2 text-[13px] leading-[1.4] text-secondary">
          <bdi>
            <Highlight text={result.snippet} terms={terms} />
          </bdi>
        </span>
        {actor ? (
          <span className="mt-1.5 flex items-center gap-1.5 text-[12px] leading-[1.4] text-muted">
            <Orb person={actor} size={18} />
            <bdi>
              {actor.name} {result.kind === "doc" ? "edited" : "uploaded"}{" "}
              {relativeDay(result.kind === "person" ? today : result.updated, today)}
            </bdi>
          </span>
        ) : (
          <span className="mt-1.5 text-[12px] leading-[1.4] text-muted">
            <bdi>{result.kind === "person" ? result.email : ""}</bdi>
          </span>
        )}
      </span>
    </li>
  );
}

export function SkeletonRows({ reduced }: { reduced: boolean }) {
  return (
    <div aria-hidden className="flex flex-col gap-[2px]">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="flex gap-4 rounded-[22px] px-4 py-[14px]">
          <div
            className={cn("size-10 shrink-0 rounded-full bg-surface-muted", !reduced && "animate-pulse")}
          />
          <div className="flex flex-1 flex-col gap-[2px] pt-0.5">
            <div className={cn("h-[15px] w-2/5 rounded-md bg-surface-muted", !reduced && "animate-pulse")} />
            <div className={cn("mt-1 h-3 w-1/4 rounded-md bg-surface-muted", !reduced && "animate-pulse")} />
            <div className={cn("mt-2.5 h-3.5 w-11/12 rounded-md bg-surface-muted", !reduced && "animate-pulse")} />
            <div className={cn("mt-1 h-3.5 w-3/5 rounded-md bg-surface-muted", !reduced && "animate-pulse")} />
          </div>
        </div>
      ))}
    </div>
  );
}

export interface ActiveChip {
  key: string;
  label: string;
  value: string;
}

export function ChipsBar({
  chips,
  onRemove,
  onClearAll,
}: {
  chips: ActiveChip[];
  onRemove: (key: string) => void;
  onClearAll: () => void;
}) {
  return (
    <div className="flex min-h-[52px] flex-wrap items-center gap-2 rounded-[18px] border border-border px-3 py-2">
      {chips.map((chip) => (
        <span
          key={chip.key}
          className="flex h-8 items-center gap-1.5 rounded-full border border-border bg-surface-muted ps-3 pe-1.5 text-[13px] leading-[1.4] text-foreground"
        >
          <span className="text-muted">{chip.label} ·</span>
          <span className="font-medium">{chip.value}</span>
          <button
            type="button"
            aria-label={`Remove ${chip.label} filter ${chip.value}`}
            onClick={() => onRemove(chip.key)}
            className="flex size-6 items-center justify-center rounded-full text-muted outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-focus"
          >
            <X className="size-3.5" strokeWidth={1.5} aria-hidden />
          </button>
        </span>
      ))}
      <button
        type="button"
        onClick={onClearAll}
        className="ms-auto h-8 rounded-[10px] px-2 text-[13px] leading-[1.4] font-medium text-muted outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-focus"
      >
        Clear all
      </button>
    </div>
  );
}

export function EmptyState({
  query,
  fix,
  suggestions,
  onPick,
}: {
  query: string;
  fix: string | null;
  suggestions: string[];
  onPick: (query: string) => void;
}) {
  return (
    <div className="flex flex-col items-center px-6 py-24 text-center">
      <span className="flex size-11 items-center justify-center rounded-full bg-surface-muted text-muted">
        <SearchX className="size-5" strokeWidth={1.5} aria-hidden />
      </span>
      <p className="mt-4 text-[15px] leading-[1.4] font-medium text-foreground">
        No results for “<bdi>{query}</bdi>”
      </p>
      <p className="mt-1 text-[13px] leading-[1.4] text-muted">
        {fix ? (
          <>
            Did you mean{" "}
            <button
              type="button"
              onClick={() => onPick(fix)}
              className="font-medium text-foreground underline underline-offset-2 outline-none focus-visible:ring-2 focus-visible:ring-focus"
            >
              {fix}
            </button>
            ?
          </>
        ) : (
          "Try a broader word, or one of these searches."
        )}
      </p>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        {suggestions.slice(0, 3).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => onPick(s)}
            className="h-9 rounded-full border border-border bg-surface px-3.5 text-[13px] leading-[1.4] font-medium text-foreground outline-none hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-focus"
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
