import { useState } from "react";
import { Check, Copy, Eye, EyeOff, Info, KeyRound, Pencil } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "./motion";
import { ACCENT_TEXT, CheckMark, EnvPill, FOCUS } from "./parts";
import { RowEditor } from "./editor";
import { ENVIRONMENTS } from "./sample-data";
import type { EnvName, EnvVariable, EnvVariablesLabels } from "./types";

export interface RowHandlers {
  onToggleEnv: (row: EnvVariable, env: EnvName) => void;
  onSaveValue: (row: EnvVariable, value: string, sensitive: boolean) => void;
  onRemove: (row: EnvVariable) => void;
}

export function VariableRow({
  row,
  labels,
  changed,
  glow,
  note,
  handlers,
}: {
  row: EnvVariable;
  labels: EnvVariablesLabels;
  changed: boolean;
  glow: boolean;
  note?: string;
  handlers: RowHandlers;
}) {
  const [revealed, setRevealed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [editing, setEditing] = useState(false);
  const reduced = useReducedMotion();

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(row.value);
    } catch {
      /* clipboard unavailable */
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <li
      className={`border-t border-border-subtle transition-colors duration-700 ${
        glow ? "bg-[color-mix(in_oklab,var(--accent)_7%,transparent)]" : ""
      }`}
    >
      <div className="grid items-center gap-x-3 px-4 py-2.5 @min-[760px]:grid-cols-[minmax(0,383px)_minmax(0,1fr)_92px_92px_92px_52px] @min-[760px]:px-6">
        <div className="flex min-w-0 items-start justify-between gap-3 @min-[760px]:block">
          <div className="min-w-0">
            <span className="flex items-center gap-1.5 text-xs leading-[17.4px]">
              <KeyRound aria-hidden="true" className="size-3.5 shrink-0 text-muted" />
              <bdi dir="ltr" className="truncate font-mono font-medium text-foreground">
                {row.key}
              </bdi>
              {changed && <span aria-hidden="true" className={`size-1.5 shrink-0 rounded-full bg-current ${ACCENT_TEXT}`} />}
            </span>
            <span className={`block truncate text-xs leading-[17.4px] ${changed ? ACCENT_TEXT : "text-muted"}`}>
              {changed ? (
                labels.changedWaiting
              ) : (
                <bdi dir="ltr">
                  {labels.updated} {row.updated} {labels.by} {row.updatedBy}
                </bdi>
              )}
            </span>
          </div>
          <EditButton row={row} labels={labels} editing={editing} onClick={() => setEditing((e) => !e)} className="@min-[760px]:hidden" />
        </div>

        <div className="mt-1 flex h-9 min-w-0 items-center gap-1 @min-[760px]:mt-0">
          <span className="min-w-0 flex-1 truncate font-mono text-xs leading-[17.4px] tracking-[0.08em] text-muted">
            {revealed && !row.sensitive ? (
              <bdi dir="ltr" className="tracking-normal text-foreground">{row.value}</bdi>
            ) : (
              <>
                <span aria-hidden="true">{"•".repeat(16)}</span>
                <span className="sr-only">{row.sensitive ? labels.sensitiveValue : labels.hiddenValue}</span>
              </>
            )}
          </span>
          {row.sensitive ? (
            <span className="flex shrink-0 items-center gap-1.5 text-xs leading-[17.4px] text-secondary">
              <Info aria-hidden="true" className="size-3.5" />
              {labels.sensitive}
            </span>
          ) : (
            <>
              {revealed && (
                <button
                  type="button"
                  aria-label={`${labels.copy} ${row.key}`}
                  onClick={copy}
                  className={`flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-[13px] text-secondary transition-colors hover:bg-surface-muted hover:text-foreground ${FOCUS}`}
                >
                  {copied ? <Check aria-hidden="true" className="size-4" /> : <Copy aria-hidden="true" className="size-4" />}
                </button>
              )}
              <button
                type="button"
                aria-pressed={revealed}
                aria-label={`${revealed ? labels.hide : labels.reveal} ${row.key}`}
                onClick={() => setRevealed((r) => !r)}
                className={`flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-[13px] text-secondary transition-colors hover:bg-surface-muted hover:text-foreground ${FOCUS}`}
              >
                {revealed ? <EyeOff aria-hidden="true" className="size-4" /> : <Eye aria-hidden="true" className="size-4" />}
              </button>
            </>
          )}
        </div>

        <div
          role="group"
          aria-label={row.key}
          className="mt-1 grid grid-cols-2 gap-2 @min-[760px]:contents"
        >
          {ENVIRONMENTS.map((env) => {
            const on = row.environments.includes(env.id);
            return (
              <span key={env.id} className="contents">
                <button
                  type="button"
                  aria-pressed={on}
                  aria-label={`${env.name} ${labels.forEnv} ${row.key}`}
                  onClick={() => handlers.onToggleEnv(row, env.id)}
                  className={`hidden h-11 w-[92px] cursor-pointer items-center justify-center rounded-xl px-2 transition-colors hover:bg-surface-muted @min-[760px]:flex ${FOCUS}`}
                >
                  <CheckMark on={on} />
                  <span className="sr-only">{env.name}</span>
                </button>
                <span className="[&_button]:w-full @min-[760px]:hidden">
                  <EnvPill
                    name={env.name}
                    on={on}
                    label={`${env.name} ${labels.forEnv} ${row.key}`}
                    onToggle={() => handlers.onToggleEnv(row, env.id)}
                  />
                </span>
              </span>
            );
          })}
        </div>

        <EditButton row={row} labels={labels} editing={editing} onClick={() => setEditing((e) => !e)} className="hidden justify-self-end @min-[760px]:flex" />
      </div>

      <AnimatePresence initial={false}>
        {note && (
          <motion.p
            key="note"
            role="alert"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={pickTransition(reduced, motionTokens.spring.smooth)}
            className="overflow-hidden px-4 text-xs leading-[17.4px] text-tone-amber @min-[760px]:px-6"
          >
            <span className="block pb-2.5">{note}</span>
          </motion.p>
        )}
        {editing && (
          <motion.div
            key="editor"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={pickTransition(reduced, motionTokens.spring.smooth)}
            className="overflow-hidden"
          >
            <RowEditor
              row={row}
              labels={labels}
              onCancel={() => setEditing(false)}
              onSave={(value, sensitive) => {
                handlers.onSaveValue(row, value, sensitive);
                setEditing(false);
              }}
              onRemove={() => handlers.onRemove(row)}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

function EditButton({
  row,
  labels,
  editing,
  onClick,
  className,
}: {
  row: EnvVariable;
  labels: EnvVariablesLabels;
  editing: boolean;
  onClick: () => void;
  className: string;
}) {
  return (
    <button
      type="button"
      aria-label={`${labels.edit} ${row.key}`}
      aria-expanded={editing}
      onClick={onClick}
      className={`size-8 shrink-0 cursor-pointer items-center justify-center rounded-[13px] transition-colors hover:bg-surface-muted ${editing ? `bg-surface-muted ${ACCENT_TEXT}` : "text-secondary hover:text-foreground"} ${FOCUS} ${className}`}
    >
      <Pencil aria-hidden="true" className="size-4" />
    </button>
  );
}

