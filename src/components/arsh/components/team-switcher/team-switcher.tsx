"use client";

import { ChevronsUpDown } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CreateView } from "./create-view";
import { JoinView } from "./join-view";
import { ListView } from "./list-view";
import { NamePlan, Spinner, SwitchingLine, WorkspaceTile } from "./parts";
import { fill } from "./types";
import type { TeamSwitcherProps } from "./types";
import { useTeamSwitcher } from "./use-team-switcher";

export function TeamSwitcher(props: TeamSwitcherProps) {
  const s = useTeamSwitcher(props);
  const { labels, open, view, switching, display } = s;
  const reduce = useReducedMotion();
  return (
    <div
      ref={s.rootRef}
      className={`relative w-full max-w-[360px] font-sans ${props.className ?? ""}`}
      style={props.style}
      onKeyDown={s.onRootKeyDown}
      onBlur={(event) => {
        // relatedTarget is null when clicking a non-focusable row inside the
        // panel; the outside-pointerdown handler covers true outside clicks.
        if (
          open &&
          event.relatedTarget &&
          !event.currentTarget.contains(event.relatedTarget as Node)
        )
          s.closeMenu();
      }}
    >
      <button
        ref={s.triggerRef}
        type="button"
        disabled={props.disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-busy={switching ? true : undefined}
        aria-label={fill(labels.workspaceAria, {
          name: display.name,
          detail: switching ? labels.switchingWorkspace : s.detail,
        })}
        onClick={() => (open ? s.closeMenu() : s.openMenu())}
        onKeyDown={(event) => {
          if (!open && event.key === "ArrowDown") {
            event.preventDefault();
            s.openMenu();
          }
        }}
        className="flex h-14 w-full items-center gap-3 rounded-[14px] border border-border ps-3 pe-4 text-start outline-none transition-colors hover:bg-surface-muted focus-visible:border-accent disabled:cursor-default disabled:opacity-60"
        style={{
          background: open
            ? "color-mix(in oklab, var(--surface-muted) 88%, var(--surface))"
            : "color-mix(in oklab, var(--surface-muted) 55%, var(--surface))",
        }}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={`${display.id}-${switching ? "switching" : "ready"}`}
            className="flex min-w-0 flex-1 items-center gap-3"
            initial={{ opacity: 0, y: reduce ? 0 : 2 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduce ? 0 : -2 }}
            transition={{ duration: reduce ? 0.1 : 0.16 }}
          >
            <WorkspaceTile workspace={display} size={32} />
            <NamePlan
              workspace={display}
              labels={labels}
              subline={
                switching ? (
                  <SwitchingLine text={labels.switchingWorkspace} />
                ) : undefined
              }
            />
          </motion.span>
        </AnimatePresence>
        {switching ? (
          <Spinner />
        ) : (
          <ChevronsUpDown
            className="size-4 shrink-0 text-muted"
            strokeWidth={1.5}
            aria-hidden
          />
        )}
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            role="dialog"
            aria-label={labels.dialogLabel}
            className="absolute start-0 top-[calc(100%+8px)] z-50 h-[434px] w-full overflow-hidden rounded-[20px] border border-border bg-surface shadow-[0_8px_24px_-8px_oklch(0_0_0/0.1),0_1px_3px_oklch(0_0_0/0.035)]"
            style={{ transformOrigin: "50% 0" }}
            initial={{ opacity: 0, scale: reduce ? 1 : 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: reduce ? 1 : 0.98 }}
            transition={{ duration: reduce ? 0.1 : 0.18 }}
          >
            <AnimatePresence mode="wait" initial={false} custom={s.direction}>
              <motion.div
                key={view}
                className="h-full"
                initial={{ opacity: 0, x: reduce ? 0 : s.direction * 6 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: reduce ? 0 : s.direction * -6 }}
                transition={{ duration: reduce ? 0.1 : 0.18 }}
              >
                {view === "create" ? (
                  <CreateView
                    labels={labels}
                    initialName={s.createName}
                    busy={s.busy}
                    error={s.formError}
                    onBack={() => s.goView("list")}
                    onSubmit={(name) => void s.submitForm("create", name)}
                  />
                ) : view === "join" ? (
                  <JoinView
                    labels={labels}
                    busy={s.busy}
                    error={s.formError}
                    existingIds={new Set(s.list.map((w) => w.id))}
                    onBack={() => s.goView("list")}
                    onSubmit={(invite) => void s.submitForm("join", invite)}
                  />
                ) : (
                  <ListView
                    labels={labels}
                    uid={s.uid}
                    open={open}
                    query={s.query}
                    setQuery={s.setQuery}
                    highlight={s.highlight}
                    setHighlight={s.setHighlight}
                    highlightBox={s.highlightBox}
                    filtered={s.filtered}
                    list={s.list}
                    current={s.current}
                    mac={s.mac}
                    searchRef={s.searchRef}
                    listboxRef={s.listboxRef}
                    scrollRef={s.scrollRef}
                    rowRefs={s.rowRefs}
                    measureHighlight={s.measureHighlight}
                    onSearchKeyDown={s.onSearchKeyDown}
                    switchTo={s.switchTo}
                    activate={s.activate}
                    rowId={s.rowId}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </motion.div>
        ) : null}
      </AnimatePresence>
      <span role="status" aria-live="polite" className="sr-only">
        {s.announcement}
      </span>
    </div>
  );
}
