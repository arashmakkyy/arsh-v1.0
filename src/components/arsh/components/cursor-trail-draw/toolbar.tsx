import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, Cross, SquarePen, Trash2, Undo2, WandSparkles } from "lucide-react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import type { WhiteboardColor, WhiteboardShape, WhiteboardTool } from "./types";

const pillShadow =
  "shadow-[0_0_0_1px_var(--border),0_16px_36px_-10px_color-mix(in_oklab,var(--foreground)_16%,transparent),0_2px_6px_-2px_color-mix(in_oklab,var(--foreground)_8%,transparent)]";
const btn =
  "relative flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors duration-150 hover:bg-[color-mix(in_oklab,var(--foreground)_7%,transparent)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--ctd-accent)] disabled:pointer-events-none disabled:opacity-40 [@container(max-width:560px)]:size-[30px]";
const btnIdle = `${btn} text-[var(--text-secondary)]`;
const btnActive = `${btn} text-[var(--ctd-accent)]`;

interface ToolbarProps {
  colors: WhiteboardColor[];
  tool: WhiteboardTool;
  colorId: string;
  snap: boolean;
  canUndo: boolean;
  onTool: (tool: WhiteboardTool) => void;
  onColor: (id: string) => void;
  onSnap: () => void;
  onUndo: () => void;
  onClear: () => void;
}

export function WhiteboardToolbar(p: ToolbarProps) {
  const reduced = useReducedMotion();
  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
    const buttons = [...e.currentTarget.querySelectorAll<HTMLButtonElement>("button:not(:disabled)")];
    const idx = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (idx < 0) return;
    e.preventDefault();
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const delta = e.key === "ArrowRight" ? (rtl ? -1 : 1) : e.key === "ArrowLeft" ? (rtl ? 1 : -1) : 0;
    const next =
      e.key === "Home" ? buttons[0] :
      e.key === "End" ? buttons[buttons.length - 1] :
      buttons[(idx + delta + buttons.length) % buttons.length];
    next?.focus();
  };

  const toolButton = (tool: WhiteboardTool, label: string, title: string, Icon: typeof SquarePen) => (
    <button
      type="button"
      aria-pressed={p.tool === tool}
      aria-label={label}
      title={title}
      onClick={() => p.onTool(tool)}
      className={p.tool === tool ? `${btnActive} hover:bg-transparent` : btnIdle}
    >
      {p.tool === tool && (
        <motion.span
          layoutId="ctd-tool-pill"
          aria-hidden="true"
          transition={pickTransition(reduced, motionTokens.spring.responsive)}
          className="absolute inset-0 rounded-full bg-[color-mix(in_oklab,var(--ctd-accent)_14%,transparent)]"
        />
      )}
      <Icon size={18} strokeWidth={1.5} aria-hidden="true" className="relative" />
    </button>
  );

  return (
    <div
      role="toolbar"
      aria-label="Drawing tools"
      onKeyDown={onKeyDown}
      className={`absolute inset-x-0 bottom-3.5 z-10 mx-auto flex w-fit items-center gap-0.5 rounded-full [@container(max-width:560px)]:gap-0 bg-surface/80 p-1 backdrop-blur-[16px] backdrop-saturate-[1.5] [@container(max-width:560px)]:bottom-3 [@container(max-width:560px)]:p-[3px] ${pillShadow}`}
    >
      <div className="flex items-center gap-0.5 [@container(max-width:560px)]:gap-0">
        {toolButton("pen", "Pen", "Pen (P)", SquarePen)}
        {toolButton("laser", "Laser pointer", "Laser pointer (L)", WandSparkles)}
      </div>
      <span aria-hidden="true" className="mx-0.5 h-5 w-px shrink-0 bg-border [@container(max-width:560px)]:h-4" />
      <div className="flex items-center gap-0.5 [@container(max-width:560px)]:gap-0">
        {p.colors.map((c) => (
          <button
            key={c.id}
            type="button"
            aria-pressed={p.colorId === c.id}
            aria-label={`${c.label} ink`}
            title={`${c.label} ink`}
            onClick={() => p.onColor(c.id)}
            className={`${btnIdle} [@container(max-width:560px)]:w-7`}
          >
            <span
              aria-hidden="true"
              style={{
                background: c.value,
                boxShadow:
                  p.colorId === c.id
                    ? "0 0 0 2px var(--surface), 0 0 0 3.5px " + c.value
                    : "inset 0 0 0 1px color-mix(in oklab, var(--foreground) 12%, transparent)",
              }}
              className={`block size-4 rounded-full transition-transform duration-150 ${p.colorId === c.id ? "scale-[1.12]" : ""}`}
            />
          </button>
        ))}
      </div>
      <span aria-hidden="true" className="mx-0.5 h-5 w-px shrink-0 bg-border [@container(max-width:560px)]:h-4" />
      <div className="flex items-center gap-0.5 [@container(max-width:560px)]:gap-0">
        <button
          type="button"
          aria-pressed={p.snap}
          aria-label="Snap shapes"
          title="Snap shapes (S)"
          onClick={p.onSnap}
          className={p.snap ? `${btnActive} bg-[color-mix(in_oklab,var(--ctd-accent)_14%,transparent)] hover:bg-[color-mix(in_oklab,var(--ctd-accent)_14%,transparent)]` : btnIdle}
        >
          <Cross size={18} strokeWidth={1.5} aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label="Undo last stroke"
          title="Undo (Ctrl or Cmd Z)"
          disabled={!p.canUndo}
          onClick={p.onUndo}
          className={btnIdle}
        >
          <Undo2 size={18} strokeWidth={1.5} aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label="Clear board"
          title="Clear board"
          disabled={!p.canUndo}
          onClick={p.onClear}
          className={btnIdle}
        >
          <Trash2 size={18} strokeWidth={1.5} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export function SnapToast({
  toast,
  onKeep,
}: {
  toast: { shape: WhiteboardShape; id: string } | null;
  onKeep: () => void;
}) {
  const reduced = useReducedMotion();
  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast.id}
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={pickTransition(reduced, motionTokens.spring.gentle)}
          className={`absolute inset-x-0 top-2.5 z-10 mx-auto flex h-10 w-fit items-center gap-2 rounded-full bg-surface/80 ps-3 pe-1 backdrop-blur-[16px] backdrop-saturate-[1.5] ${pillShadow}`}
        >
          <Check size={16} strokeWidth={1.5} aria-hidden="true" className="text-[var(--ctd-accent)]" />
          <span className="text-[13px] capitalize leading-none text-foreground">{toast.shape}</span>
          <button
            type="button"
            onClick={onKeep}
            className="flex h-8 cursor-pointer items-center rounded-full border border-border-subtle bg-surface px-3.5 text-[13px] leading-none text-foreground transition-colors duration-150 hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--ctd-accent)]"
          >
            Keep as drawn
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
