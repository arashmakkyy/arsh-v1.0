import { ArrowUpRight, Check } from "lucide-react";
import { cn } from "./cn";
import { Orb, SourceMark } from "./parts";
import type { CatchUpItem } from "./types";
import { SOURCE_NAMES } from "./types";

export function ItemRow({
  item,
  visibleWords,
  leaving,
  onOpen,
  onMarkRead,
  labels,
}: {
  item: CatchUpItem;
  visibleWords: number;
  leaving: boolean;
  onOpen: () => void;
  onMarkRead: () => void;
  labels: { open: string; markAsRead: string };
}) {
  const words = item.text.split(/\s+/);
  const streamed = visibleWords >= words.length;
  const people = item.people ?? [];
  const meta = [
    people.length
      ? (people[0]?.name ?? "") + (people.length > 1 ? ` +${people.length - 1}` : "")
      : "",
    item.context ?? "",
    item.when ?? "",
  ]
    .filter(Boolean)
    .join(" · ");
  return (
    <li
      className={cn(
        "grid transition-[grid-template-rows,opacity] duration-200 ease-out",
        leaving ? "grid-rows-[0fr] opacity-0" : "grid-rows-[1fr] opacity-100",
      )}
    >
      <div className="min-h-0 overflow-hidden">
        <div className="flex items-start gap-3 py-1 @max-[440px]:gap-1.5">
          <span className="mt-0.5 shrink-0">
            <SourceMark source={item.source} size={16} />
          </span>
          <div className="min-w-0 flex-1 @max-[440px]:max-w-[242px]">
            <p className="text-[13px] leading-5 text-foreground">
              <span className="sr-only">{SOURCE_NAMES[item.source]}: </span>
              <bdi dir="auto">
                {words.map((word, i) => (
                  <span
                    key={i}
                    className={cn(
                      "transition-opacity duration-150",
                      i < visibleWords ? "opacity-100" : "opacity-0",
                    )}
                  >
                    {word}
                    {i < words.length - 1 ? " " : ""}
                  </span>
                ))}
              </bdi>
            </p>
            {!streamed && (
              <span
                aria-hidden="true"
                className="mt-1 block h-2 w-2/5 rounded-full bg-surface-muted"
              />
            )}
            {meta && (
              <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                {people.length > 0 && (
                  <span className="flex -space-x-1.5 rtl:space-x-reverse @max-[440px]:-space-x-[5px]">
                    {people.slice(0, 3).map((p) => (
                      <Orb key={p.name} name={p.name} avatar={p.avatar} />
                    ))}
                  </span>
                )}
                <span className="min-w-0 flex-1 text-xs leading-4 text-muted @max-[440px]:max-w-full @max-[440px]:flex-none">
                  <bdi>{meta}</bdi>
                </span>
              </div>
            )}
          </div>
          <span className="flex shrink-0 items-center gap-1 @max-[440px]:gap-0">
            <button
              type="button"
              aria-label={`${labels.open}: ${item.text}`}
              title={labels.open}
              tabIndex={streamed ? 0 : -1}
              onClick={onOpen}
              className="grid size-7 place-items-center @max-[440px]:size-6 rounded-lg text-muted transition-colors hover:bg-surface-muted hover:text-foreground"
            >
              <ArrowUpRight aria-hidden="true" className="size-3.5 rtl:-scale-x-100" />
            </button>
            <button
              type="button"
              data-mark-read={item.id}
              aria-label={`${labels.markAsRead}: ${item.text}`}
              title={labels.markAsRead}
              tabIndex={streamed ? 0 : -1}
              onClick={onMarkRead}
              className="grid size-7 place-items-center @max-[440px]:size-6 rounded-lg text-muted transition-colors hover:bg-surface-muted hover:text-foreground"
            >
              <Check aria-hidden="true" className="size-3.5" />
            </button>
          </span>
        </div>
      </div>
    </li>
  );
}
