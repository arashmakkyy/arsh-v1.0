import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronDown, Copy, RotateCcw } from "lucide-react";
import { cn } from "./cn";
import { GROUPS, type Role } from "./data";
import { motionTokens, pickTransition } from "./motion";
import { Box, GroupIcon, LockGlyph, UnsavedDot, type BoxState } from "./parts";
import type { RolesState } from "./use-roles";
function Cell({
  state, role, cellKey, box, label, onToggle, changed = false,
}: {
  state: RolesState;
  role: Role;
  cellKey: string;
  box: BoxState;
  label: string;
  onToggle: () => void;
  changed?: boolean;
}) {
  return (
    <div
      role="gridcell"
      className="flex w-[var(--rp-role)] shrink-0 items-center justify-center"
      onMouseEnter={(e) => state.setBand({ x: e.currentTarget.offsetLeft, w: e.currentTarget.offsetWidth })}
    >
      <button
        ref={(el) => {
          if (el) state.cellRefs.current.set(cellKey, el);
          else state.cellRefs.current.delete(cellKey);
        }}
        type="button"
        role="checkbox"
        aria-checked={box === "mixed" ? "mixed" : box === "on"}
        aria-label={label}
        aria-disabled={role.locked || undefined}
        tabIndex={state.activeCell === cellKey ? 0 : -1}
        onFocus={() => state.setActiveCell(cellKey)}
        onClick={onToggle}
        onKeyDown={(e) => state.cellKeyDown(e, cellKey)}
        className="relative flex h-8 w-10 cursor-pointer items-center justify-center rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
      >
        <Box state={box} locked={role.locked} />
        {changed && <UnsavedDot className="absolute end-[3px] top-1/2 -translate-y-1/2" />}
      </button>
    </div>
  );
}
function RoleHeader({ state, role }: { state: RolesState; role: Role }) {
  const reduced = useReducedMotion();
  const open = state.menuRole === role.id;
  const changed = state.changedRoles.some((r) => r.id === role.id);
  return (
    <div
      role="columnheader"
      className="relative flex w-[var(--rp-role)] shrink-0 justify-center"
      onMouseEnter={(e) => state.setBand({ x: e.currentTarget.offsetLeft, w: e.currentTarget.offsetWidth })}
    >
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => state.setMenuRole(open ? null : role.id)}
        className="relative mx-[3px] my-[6px] flex h-11 w-full cursor-pointer flex-col items-center justify-center gap-px rounded-[10px] px-1 outline-none hover:bg-[color:color-mix(in_oklab,var(--foreground)_4%,transparent)] focus-visible:ring-2 focus-visible:ring-accent/50"
      >
        <span className="flex items-center gap-1 font-medium @max-[540px]:text-[12px] @max-[540px]:leading-[17.4px]">
          {role.locked && <LockGlyph className="text-muted @max-[540px]:hidden" />}
          <bdi dir="ltr">{role.name}</bdi>
          <ChevronDown aria-hidden size={14} strokeWidth={1.5} className="text-muted @max-[540px]:hidden" />
        </span>
        <span className="relative text-[12px] leading-[17.4px] text-muted">
          {state.isNewRole(role) ? (
            "New role"
          ) : (
            <bdi dir="ltr">{role.people === 1 ? "1 person" : `${role.people} people`}</bdi>
          )}
          {changed && <UnsavedDot className="absolute -start-2.5 top-1/2 -translate-y-1/2" />}
          {role.locked && <span className="sr-only">, permissions are fixed</span>}
        </span>
      </button>
      <AnimatePresence>
        {open && (
          <>
            <button
              aria-hidden
              tabIndex={-1}
              className="fixed inset-0 z-30 cursor-default"
              onClick={() => state.setMenuRole(null)}
            />
            <motion.div
              role="menu"
              aria-label={`${role.name} actions`}
              initial={{ opacity: 0, y: -4, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.98 }}
              transition={pickTransition(reduced, motionTokens.spring.responsive)}
              className="absolute top-full z-40 mt-1 w-[262px] rounded-[14px] border border-border bg-surface p-1.5 shadow-[0_8px_24px_-8px_oklch(0%_0_0/0.1),0_1px_3px_oklch(0%_0_0/0.035)] [inset-inline-start:50%] [translate:-50%_0]"
            >
              <div className="px-2.5 pt-1.5 pb-2">
                <p className="font-medium"><bdi dir="ltr">{role.name}</bdi></p>
                <p className="text-[12px] leading-[17.4px] text-muted">
                  <bdi dir="ltr">{role.members}</bdi>
                </p>
              </div>
              <button
                type="button"
                role="menuitem"
                onClick={() => state.duplicateRole(role)}
                className="flex h-8 w-full cursor-pointer items-center gap-2 rounded-[9px] px-2.5 text-start outline-none hover:bg-[color:color-mix(in_oklab,var(--foreground)_5%,transparent)] focus-visible:bg-[color:color-mix(in_oklab,var(--foreground)_5%,transparent)]"
              >
                <Copy aria-hidden size={14} strokeWidth={1.5} className="text-muted" /> Duplicate role
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => state.revertRole(role)}
                className="flex h-8 w-full cursor-pointer items-center gap-2 rounded-[9px] px-2.5 text-start outline-none hover:bg-[color:color-mix(in_oklab,var(--foreground)_5%,transparent)] focus-visible:bg-[color:color-mix(in_oklab,var(--foreground)_5%,transparent)]"
              >
                <RotateCcw aria-hidden size={14} strokeWidth={1.5} className="text-muted" /> Revert changes
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
export function Matrix({ state }: { state: RolesState }) {
  const reduced = useReducedMotion();
  return (
    <div className="overflow-x-auto overflow-y-hidden border-t border-border">
      <div
        role="grid"
        aria-label="Permissions by role"
        className="relative w-max [--rp-label:200px] [--rp-role:108px] @max-[540px]:[--rp-label:47.66cqw] @max-[540px]:[--rp-role:25.84cqw]"
        onMouseLeave={() => state.setBand(null)}
      >
        <AnimatePresence>
          {state.band && (
            <motion.span
              aria-hidden
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, x: state.band.x, width: state.band.w }}
              exit={{ opacity: 0 }}
              transition={pickTransition(reduced, motionTokens.spring.responsive)}
              className="pointer-events-none absolute inset-y-1 start-0 rounded-[10px] bg-[color:color-mix(in_oklab,var(--foreground)_3.5%,transparent)]"
            />
          )}
        </AnimatePresence>
        <div role="row" className="flex bg-surface">
          <div
            role="columnheader"
            className="sticky start-0 z-20 flex w-[var(--rp-label)] shrink-0 items-end bg-surface px-3 pt-2 pb-3 ps-5 text-[12px] leading-[15.6px] text-muted @max-[540px]:ps-2.5"
          >
            Permission
          </div>
          {state.roles.map((role) => (
            <RoleHeader key={role.id} state={state} role={role} />
          ))}
        </div>
        {GROUPS.map((group) => {
          const isCollapsed = state.collapsed.has(group.id);
          return (
            <div key={group.id}>
              <div role="row" className="flex border-t border-border bg-surface">
                <div
                  role="rowheader"
                  className="sticky start-0 z-20 flex w-[var(--rp-label)] shrink-0 items-center bg-surface px-3 py-1 ps-5 @max-[540px]:ps-2.5"
                >
                  <button
                    type="button"
                    aria-expanded={!isCollapsed}
                    onClick={() => state.toggleCollapsed(group.id)}
                    className="-ms-[5px] flex h-8 cursor-pointer items-center gap-2 rounded-[13px] border border-transparent px-1.5 font-medium text-secondary outline-none hover:bg-[color:color-mix(in_oklab,var(--foreground)_4%,transparent)] focus-visible:ring-2 focus-visible:ring-accent/50"
                  >
                    <ChevronDown
                      aria-hidden
                      size={16}
                      strokeWidth={1.5}
                      className={cn(
                        "text-muted transition-transform duration-200 @max-[540px]:hidden",
                        isCollapsed && "-rotate-90 rtl:rotate-90",
                      )}
                    />
                    <GroupIcon icon={group.icon} />
                    <span className="@max-[540px]:text-[12px] @max-[540px]:leading-[17.4px]">
                      <bdi dir="ltr">{group.name}</bdi>
                    </span>
                    <span className="font-normal text-muted @max-[540px]:hidden">
                      {group.permissions.length}
                      <span className="sr-only"> permissions</span>
                    </span>
                  </button>
                </div>
                {state.roles.map((role) => (
                  <Cell
                    key={role.id}
                    state={state}
                    role={role}
                    cellKey={`g-${group.id}:${role.id}`}
                    box={state.boxState(role, group.permissions.map((p) => p.id))}
                    label={`${role.name}: all ${group.name.toLowerCase()} permissions${role.locked ? ", always on" : ""}`}
                    onToggle={() => state.toggleGroup(role, group.id)}
                  />
                ))}
              </div>
              <AnimatePresence initial={false}>
                {!isCollapsed && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={pickTransition(reduced, motionTokens.spring.smooth)}
                    className="overflow-hidden"
                  >
                    {group.permissions.map((perm) => (
                      <div key={perm.id} role="row" className="flex border-t border-border-subtle bg-surface">
                        <div
                          role="rowheader"
                          className="sticky start-0 z-20 flex min-h-[39px] w-[var(--rp-label)] shrink-0 items-center bg-surface px-3 py-2 ps-11 leading-[16.9px] @max-[540px]:ps-[22px] @max-[540px]:text-[12px] @max-[540px]:leading-[15.6px]"
                        >
                          <bdi dir="ltr">{perm.label}</bdi>
                        </div>
                        {state.roles.map((role) => (
                          <Cell
                            key={role.id}
                            state={state}
                            role={role}
                            cellKey={`${perm.id}:${role.id}`}
                            box={state.boxState(role, [perm.id])}
                            label={`${role.name}: ${perm.label}${role.locked ? ", always on" : ""}`}
                            onToggle={() => state.togglePermission(role, perm.id, perm.verb)}
                            changed={state.cellChanged(role, perm.id)}
                          />
                        ))}
                      </div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}
