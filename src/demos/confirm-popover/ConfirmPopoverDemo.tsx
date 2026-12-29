import { Folder, Trash2, UserMinus } from "lucide-react";
import { useRef, useState } from "react";
import { ConfirmPopover } from "../../components/arsh/components/confirm-popover";

const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

/** Glossy photo-orb avatar matching the reference sample artwork. */
function Orb() {
  return (
    <span
      aria-hidden="true"
      className="relative block size-8 shrink-0 overflow-hidden rounded-full"
      style={{
        background:
          "radial-gradient(circle at 30% 24%, oklch(90% 0.08 350) 0%, transparent 48%),"
          + "radial-gradient(circle at 82% 86%, oklch(60% 0.15 270) 0%, transparent 52%),"
          + "linear-gradient(145deg, oklch(80% 0.13 355), oklch(68% 0.17 340) 55%, oklch(60% 0.16 300))",
        boxShadow:
          "inset 0 0 0 1px oklch(30% 0.08 320 / 0.35), inset -3px -5px 8px oklch(35% 0.12 300 / 0.45),"
          + " inset 3px 4px 7px oklch(96% 0.03 350 / 0.55)",
      }}
    >
      <span
        className="absolute top-[7%] start-[30%] h-[52%] w-[13%] rounded-full"
        style={{ background: "linear-gradient(oklch(98% 0.01 350 / 0.85), transparent)" }}
      />
    </span>
  );
}

export function ConfirmPopoverDemo() {
  const [fail, setFail] = useState(false);
  const [status, setStatus] = useState("");
  const failRef = useRef(false);
  failRef.current = fail;

  return (
    <div
      className="flex min-h-full w-full items-center justify-center px-4 py-8 font-sans text-foreground"
      style={{ backgroundColor: "color-mix(in oklab, var(--foreground) 1.5%, var(--background))" }}
    >
      <div className="flex w-[400px] max-w-full flex-col gap-[14px] py-12">
        <section className="rounded-3xl border border-border bg-surface px-3 py-2">
          <h3 className="px-px pt-4 pb-2 font-display text-[15px] font-medium tracking-[-0.005em]">
            Atlas settings
          </h3>
          <div className="flex items-center gap-3 py-4">
            <Orb />
            <div className="min-w-0 flex-1">
              <span className="block truncate text-[13px] leading-[1.45] font-medium">Jordan Reyes</span>
              <span className="block text-xs leading-[1.45] text-[var(--text-secondary)]">Editor</span>
            </div>
            <ConfirmPopover
              icon={<UserMinus size={16} strokeWidth={1.5} />}
              align="end"
              title="Remove Jordan from Atlas?"
              description="Jordan will lose access immediately."
              confirmLabel="Remove"
              pendingLabel="Removing…"
              successLabel="Removed"
              errorTitle="Couldn't remove Jordan"
              onConfirm={async () => {
                await wait(450);
                if (failRef.current) throw new Error("The server didn't respond. Nothing was changed.");
              }}
              onDone={() => setStatus("Jordan removed")}
            >
              Remove
            </ConfirmPopover>
          </div>
          <div className="flex items-center gap-3 border-t border-[color-mix(in_oklab,var(--border)_45%,var(--surface))] py-4">
            <span className="flex w-8 shrink-0 justify-center text-[var(--text-secondary)]">
              <Folder size={18} strokeWidth={1.5} aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <span className="block truncate text-[13px] leading-[1.45] font-medium">Delete project</span>
              <span className="block text-xs leading-[1.45] text-[var(--text-secondary)]">14 deployments</span>
            </div>
            <ConfirmPopover
              icon={<Trash2 size={16} strokeWidth={1.5} />}
              align="end"
              title="Delete Atlas?"
              description="All deployments and logs will be lost."
              confirmText="atlas"
              confirmLabel="Delete"
              pendingLabel="Deleting…"
              successLabel="Deleted"
              errorTitle="Couldn't delete Atlas"
              onConfirm={async ({ setProgress }) => {
                for (let step = 1; step <= 10; step += 1) {
                  await wait(85);
                  setProgress(step / 10);
                  if (failRef.current && step === 7) {
                    throw new Error("The server didn't respond. Nothing was changed.");
                  }
                }
              }}
              onDone={() => setStatus("Atlas deleted")}
            >
              Delete
            </ConfirmPopover>
          </div>
        </section>
        <div className="flex h-11 items-center justify-between px-2">
          <label className="flex cursor-pointer items-center gap-2.5 text-[13px] text-[var(--text-secondary)]">
            <button
              type="button"
              role="switch"
              aria-checked={fail}
              aria-label="Simulate failure"
              onClick={() => setFail((v) => !v)}
              className="relative h-5 w-8 shrink-0 cursor-pointer rounded-full transition-colors focus-visible:shadow-[var(--focus-ring)] focus-visible:outline-none"
              style={{ backgroundColor: fail ? "var(--accent)" : "var(--control-track)" }}
            >
              <span
                aria-hidden="true"
                className="absolute top-0.5 start-0.5 size-4 rounded-full bg-[var(--control-thumb)] shadow-[var(--control-thumb-shadow)] transition-transform"
                style={{ transform: fail ? "translateX(12px)" : undefined }}
              />
            </button>
            Simulate failure
          </label>
          <span aria-live="polite" className="text-[13px] text-[var(--text-secondary)]"><bdi>{status}</bdi></span>
        </div>
      </div>
    </div>
  );
}
