import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "./cn";
import { MEMBERS } from "./data";
import { motionTokens, pickTransition } from "./motion";
import { LockGlyph, Orb, RollingDigit } from "./parts";
import type { RolesState } from "./use-roles";

export function Header({ roleCount }: { roleCount: number }) {
  return (
    <header className="flex items-end justify-between gap-4 px-5 py-4 @max-[540px]:flex-col @max-[540px]:items-start @max-[540px]:gap-3 @max-[540px]:px-2.5 @max-[540px]:py-3.5">
      <div className="flex flex-col gap-[2px]">
        <h2 className="text-[15px] leading-[16.5px] font-medium tracking-[-0.15px]">
          Roles and permissions
        </h2>
        <p className="text-[12px] leading-[17.4px] text-secondary">
          <bdi dir="ltr">
            Kestrel Analytics · <span className="font-medium text-foreground">28</span> members across{" "}
            <span className="font-medium text-foreground">
              <RollingDigit digit={roleCount} />
            </span>{" "}
            roles
          </bdi>
        </p>
      </div>
      <div role="group" aria-label="Workspace members" className="flex ps-1.5">
        {MEMBERS.map((m, i) => (
          <span
            key={m.name}
            title={m.name}
            className={cn("relative", i > 0 && "-ms-1.5")}
            style={{ zIndex: i + 1 }}
          >
            <Orb {...m} />
          </span>
        ))}
        <span className="relative z-10 -ms-1.5 flex size-7 items-center justify-center rounded-full border-2 border-surface bg-surface-muted text-[10px] leading-[14.5px] font-medium text-secondary shadow-[0_0_0_2px_var(--surface)]">
          +24
        </span>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="flex flex-wrap gap-x-5 gap-y-1.5 border-t border-border px-5 py-3 text-[12px] leading-[17.4px] text-muted @max-[540px]:px-2.5">
      <span className="flex items-center gap-1.5">
        <LockGlyph />
        Owners always have every permission
      </span>
      <span className="flex items-center gap-1.5">
        <span aria-hidden className="block size-[5px] rounded-full bg-warning" />
        Unsaved change
      </span>
    </footer>
  );
}

export function ReviewBar({ state }: { state: RolesState }) {
  const reduced = useReducedMotion();
  const { changeCount, changedRoles, affected, phase, discard, save } = state;
  const showBar = changeCount > 0 || phase !== "idle";
  return (
    <AnimatePresence>
      {showBar && (
        <motion.div
          initial={{ height: 0 }}
          animate={{ height: 76 }}
          exit={{ height: 0 }}
          transition={pickTransition(reduced, motionTokens.spring.smooth)}
          className="relative overflow-hidden"
        >
          <motion.div
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 24, opacity: 0 }}
            transition={pickTransition(reduced, motionTokens.spring.smooth)}
            className="absolute inset-x-0 bottom-[16.8px] mx-auto flex w-[600px] max-w-[calc(100%-32px)] items-center justify-between gap-4 rounded-[14px] border border-border bg-surface py-2 ps-4 pe-2 shadow-[0_16px_36px_-10px_oklch(0%_0_0/0.16),0_2px_6px_-2px_oklch(0%_0_0/0.05)]"
          >
            <div>
              <p className="font-medium">
                {phase === "saved" ? (
                  "Permissions saved"
                ) : (
                  <bdi dir="ltr">
                    <RollingDigit digit={Math.min(changeCount, 9)} /> unsaved{" "}
                    {changeCount === 1 ? "change" : "changes"}
                  </bdi>
                )}
              </p>
              <p className="text-[12px] leading-[17.4px] text-muted">
                <bdi dir="ltr">
                  {changedRoles.length === 1
                    ? `${changedRoles[0]?.name ?? ""} · affects ${affected} ${affected === 1 ? "person" : "people"}`
                    : `${changedRoles.length} roles · affects ${affected} people`}
                </bdi>
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={discard}
                disabled={phase !== "idle"}
                className="h-8 cursor-pointer rounded-[13px] px-3 font-medium text-secondary outline-none hover:bg-[color:color-mix(in_oklab,var(--foreground)_5%,transparent)] focus-visible:ring-2 focus-visible:ring-accent/50 disabled:opacity-50"
              >
                Discard
              </button>
              <button
                type="button"
                onClick={save}
                disabled={phase !== "idle" || changeCount === 0}
                className="h-8 cursor-pointer rounded-[13px] bg-accent px-3 font-medium text-accent-foreground dark:bg-[color:color-mix(in_oklab,var(--accent)_90%,white)] outline-none focus-visible:ring-2 focus-visible:ring-accent/50 disabled:opacity-70"
              >
                {phase === "saving" ? "Saving…" : phase === "saved" ? "Saved" : "Save changes"}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
