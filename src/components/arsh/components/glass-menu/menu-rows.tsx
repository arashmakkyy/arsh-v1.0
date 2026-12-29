import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import { motion } from "motion/react";
import type { RefObject } from "react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import type { GlassMenuGroup, GlassMenuItem } from "./types";

export const BACK_ID = "__glass-menu-back";

interface RowProps {
  item: GlassMenuItem;
  active: boolean;
  pillId: string;
  reduced: boolean;
  registerRef: (id: string, el: HTMLButtonElement | null) => void;
  onHover: (item: GlassMenuItem) => void;
  onChoose: (item: GlassMenuItem) => void;
}

function MenuRow({ item, active, pillId, reduced, registerRef, onHover, onChoose }: RowProps) {
  const isBack = item.id === BACK_ID;
  const danger = item.danger && !item.disabled;
  return (
    <div role="none" className="relative">
      <button
        ref={(el) => registerRef(item.id, el)}
        type="button"
        role={item.checked !== undefined ? "menuitemcheckbox" : "menuitem"}
        aria-checked={item.checked !== undefined ? item.checked : undefined}
        aria-haspopup={item.items ? "menu" : undefined}
        aria-disabled={item.disabled || undefined}
        disabled={item.disabled}
        tabIndex={active ? 0 : -1}
        onPointerMove={() => !item.disabled && onHover(item)}
        onClick={() => !item.disabled && onChoose(item)}
        className={[
          "relative flex h-9 w-full items-center gap-2.5 rounded-2xl px-2.5 text-start",
          "text-[13px] leading-[1.45] outline-none select-none",
          "focus-visible:shadow-[var(--focus-ring)]",
          danger
            ? "text-[var(--danger)]"
            : isBack
              ? "text-[var(--text-secondary)]"
              : "text-foreground",
          item.disabled ? "cursor-default opacity-40" : "cursor-pointer",
        ].join(" ")}
      >
        {active && !item.disabled ? (
          <motion.span
            layoutId={pillId}
            aria-hidden="true"
            transition={pickTransition(reduced, motionTokens.spring.responsive)}
            className="absolute inset-0 rounded-2xl bg-[color-mix(in_oklab,var(--gm-accent)_16%,transparent)] shadow-[inset_0_1px_0_color-mix(in_oklab,var(--surface)_70%,transparent),0_1px_2px_oklch(0%_0_0/0.06)] dark:bg-[color-mix(in_oklab,var(--gm-accent)_24%,transparent)] dark:shadow-[inset_0_1px_0_oklch(100%_0_0/0.14),0_1px_2px_oklch(0%_0_0/0.3)]"
          />
        ) : null}
        <span
          aria-hidden="true"
          className={[
            "relative flex size-4 shrink-0 items-center justify-center transition-colors duration-150 [&_svg]:size-4",
            danger
              ? "text-[var(--danger)]"
              : active
                ? "text-[var(--gm-accent)]"
                : "text-[var(--text-secondary)]",
          ].join(" ")}
        >
          {isBack ? <ChevronLeft size={16} strokeWidth={1.5} className="rtl:rotate-180" /> : item.icon}
        </span>
        <span className="relative min-w-0 flex-1 truncate">
          <bdi>{item.label}</bdi>
        </span>
        {item.shortcut ? (
          <kbd className="relative shrink-0 font-sans text-xs leading-[1.45] text-[var(--text-muted)]">
            <bdi>{item.shortcut}</bdi>
          </kbd>
        ) : null}
        {item.items ? (
          <ChevronRight
            size={16}
            strokeWidth={1.5}
            aria-hidden="true"
            className="relative shrink-0 text-[var(--text-muted)] rtl:rotate-180"
          />
        ) : null}
        {item.checked !== undefined ? (
          <span aria-hidden="true" className="relative flex size-4 shrink-0 items-center justify-center">
            <motion.span
              initial={false}
              animate={
                reduced
                  ? { opacity: item.checked ? 1 : 0 }
                  : { opacity: item.checked ? 1 : 0, scale: item.checked ? 1 : 0.5 }
              }
              transition={pickTransition(reduced, motionTokens.spring.snappy)}
              className="flex text-[var(--gm-accent)]"
            >
              <Check size={12} strokeWidth={2.25} />
            </motion.span>
          </span>
        ) : null}
      </button>
    </div>
  );
}

interface RowsProps {
  groups: GlassMenuGroup[];
  sub: GlassMenuItem | null;
  activeId: string | null;
  pillId: string;
  reduced: boolean;
  registerRef: RowProps["registerRef"];
  onHover: RowProps["onHover"];
  onChoose: RowProps["onChoose"];
  onBack: () => void;
}

export function MenuRows({ groups, sub, activeId, pillId, reduced, registerRef, onHover, onChoose, onBack }: RowsProps) {
  if (sub) {
    const back: GlassMenuItem = { id: BACK_ID, label: sub.label };
    return (
      <div>
        <MenuRow
          item={back}
          active={activeId === BACK_ID}
          pillId={pillId}
          reduced={reduced}
          registerRef={registerRef}
          onHover={onHover}
          onChoose={onBack}
        />
        <Separator />
        {(sub.items ?? []).map((item) => (
          <MenuRow
            key={item.id}
            item={item}
            active={activeId === item.id}
            pillId={pillId}
            reduced={reduced}
            registerRef={registerRef}
            onHover={onHover}
            onChoose={onChoose}
          />
        ))}
      </div>
    );
  }
  return (
    <div>
      {groups.map((group, index) => (
        <div key={group.id} role="group" aria-label={group.label}>
          {index > 0 ? <Separator /> : null}
          {group.label ? (
            <div
              aria-hidden="true"
              className="px-2.5 pt-1.5 pb-1 text-[11px] leading-[1.45] font-medium tracking-wide text-[var(--text-muted)]"
            >
              <bdi>{group.label}</bdi>
            </div>
          ) : null}
          {group.items.map((item) => (
            <MenuRow
              key={item.id}
              item={item}
              active={activeId === item.id}
              pillId={pillId}
              reduced={reduced}
              registerRef={registerRef}
              onHover={onHover}
              onChoose={onChoose}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

function Separator() {
  return (
    <div
      role="separator"
      aria-hidden="true"
      className="mx-2.5 my-[5px] h-px bg-[color-mix(in_oklab,var(--foreground)_9%,transparent)]"
    />
  );
}

export type RowRefs = RefObject<Map<string, HTMLButtonElement>>;
