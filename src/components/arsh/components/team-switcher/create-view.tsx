"use client";

import { useEffect, useRef, useState } from "react";
import {
  ACCENT_BG,
  Spinner,
  WorkspaceTile,
  fieldClass,
  ghostButtonClass,
  primaryButtonClass,
} from "./parts";
import { createdWorkspace } from "./samples";
import { ErrorLine, ViewShell } from "./shell";
import { slugify } from "./types";
import type { TeamSwitcherLabels } from "./types";

export function CreateView({
  labels,
  initialName,
  busy,
  error,
  onBack,
  onSubmit,
}: {
  labels: TeamSwitcherLabels;
  initialName: string;
  busy: boolean;
  error: string | null;
  onBack: () => void;
  onSubmit: (name: string) => void;
}) {
  const [name, setName] = useState(initialName);
  const [localError, setLocalError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    inputRef.current?.focus();
    const el = inputRef.current;
    el?.setSelectionRange(el.value.length, el.value.length);
  }, []);
  const trimmed = name.trim();
  const preview = createdWorkspace(slugify(trimmed) || "untitled", trimmed);
  const shownError = localError ?? error;
  return (
    <ViewShell
      title={labels.createWorkspace}
      labels={labels}
      onBack={onBack}
      onSubmit={(event) => {
        event.preventDefault();
        if (!trimmed) {
          setLocalError(labels.nameRequired);
          inputRef.current?.focus();
          return;
        }
        onSubmit(trimmed);
      }}
      footer={
        <>
          <button
            type="button"
            className={ghostButtonClass}
            onClick={onBack}
            disabled={busy}
          >
            <bdi dir="auto">{labels.cancel}</bdi>
          </button>
          <button
            type="submit"
            className={primaryButtonClass}
            style={{ background: ACCENT_BG, color: "var(--control-thumb)" }}
            disabled={busy}
            aria-busy={busy || undefined}
          >
            {busy ? <Spinner className="size-3.5 text-current" /> : null}
            <bdi dir="auto">{busy ? labels.creating : labels.createWorkspace}</bdi>
          </button>
        </>
      }
    >
      <div className="flex items-center gap-3">
        <WorkspaceTile workspace={preview} size={40} />
        <span className="flex min-w-0 flex-1 flex-col">
          <span
            className={`truncate text-[13px] leading-5 font-medium ${trimmed ? "text-foreground" : "text-muted"}`}
          >
            <bdi dir="auto">{trimmed || labels.untitledWorkspace}</bdi>
          </span>
          <span className="truncate text-xs leading-4 text-muted">
            <bdi dir="auto">
              {trimmed
                ? `/${slugify(trimmed)} · ${labels.youAreOwner}`
                : labels.freePlanOwner}
            </bdi>
          </span>
        </span>
      </div>
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="team-switcher-create-name"
          className="text-[13px] leading-[18.85px] font-medium text-foreground"
        >
          <bdi dir="auto">{labels.workspaceName}</bdi>
        </label>
        <input
          ref={inputRef}
          id="team-switcher-create-name"
          className={fieldClass}
          value={name}
          placeholder={labels.workspaceNamePlaceholder}
          autoComplete="off"
          disabled={busy}
          aria-invalid={shownError ? true : undefined}
          onChange={(event) => {
            setName(event.target.value);
            setLocalError(null);
          }}
        />
        {shownError ? <ErrorLine text={shownError} /> : null}
      </div>
    </ViewShell>
  );
}

