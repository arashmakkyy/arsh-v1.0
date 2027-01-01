import type { ArticleItem } from "./types";

/**
 * The shared hero: photo, legibility scrim, tag pill, and caption. It is its
 * own inline-size container, so title and insets follow the hero width in
 * both the card and the article sheet and the morph never distorts type.
 */
export function ArticleHero({
  item,
  variant,
  titleId,
}: {
  item: ArticleItem;
  variant: "card" | "sheet";
  titleId?: string;
}) {
  return (
    <span className="relative block h-full w-full overflow-hidden [container-type:inline-size]">
      <img
        src={item.image}
        alt={variant === "sheet" ? item.imageAlt : ""}
        draggable={false}
        className="absolute inset-0 h-full w-full object-cover select-none"
      />
      <span
        aria-hidden
        className="absolute inset-x-0 bottom-0 block h-[82%] bg-gradient-to-t from-black/[0.62] to-transparent"
      />
      {item.tag ? (
        <span className="absolute start-[clamp(10px,5cqw,34px)] top-[clamp(10px,5cqw,34px)] inline-flex items-center rounded-full bg-surface px-[10.8px] py-[5.4px] text-[12px] leading-[1.2] font-medium text-foreground shadow-[0_1px_2px_oklch(0%_0_0/0.12)]">
          {item.tag}
        </span>
      ) : null}
      <span className="absolute inset-x-[clamp(10px,5.4cqw,37px)] bottom-[clamp(12px,5cqw,34px)] grid gap-[clamp(2px,1.4cqw,10px)] text-start">
        <span
          id={titleId}
          className={`block text-[clamp(13px,5cqw,20px)] font-medium text-white ${
            variant === "sheet" ? "leading-[1.1]" : "leading-[1.3]"
          }`}
        >
          <bdi>{item.title}</bdi>
        </span>
        {item.meta ? (
          <span className="block text-[12px] leading-[1.45] font-medium text-white/80">
            <bdi>{item.meta}</bdi>
          </span>
        ) : null}
      </span>
    </span>
  );
}
