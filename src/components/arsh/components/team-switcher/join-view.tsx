"use client";

import { useEffect, useRef, useState } from "react";
import {
  ACCENT_BG,
  NamePlan,
  Spinner,
  WorkspaceTile,
  fieldClass,
  ghostButtonClass,
  primaryButtonClass,
} from "./parts";
import { sampleInvites } from "./samples";
import { ErrorLine, ViewShell } from "./shell";
import { fill, slugify } from "./types";
import type { TeamSwitcherLabels, Workspace } from "./types";

export function parseInvite(invite: string): Workspace | null {
  const value = invite.trim().toLowerCase();
  if (!value) return null;
  const sample = sampleInvites.find(
    (s) =>
      value === s.code.toLowerCase() ||
      value.endsWith(s.code.split("/").pop()!.toLowerCase()),
  );
  if (sample) return sample.workspace;
  if (/invite[/-]/.test(value) || /^[a-z0-9]{4}-[a-z0-9]{4}$/.test(value)) {
    const host = value.match(/(?:https?:\/\/)?(?:www\.)?([a-z0-9-]+)\./);
    const name = host
      ? host[1]!.charAt(0).toUpperCase() + host[1]!.slice(1)
      : "Workspace";
    return {
      id: slugify(name) || "workspace",
      name,
      plan: "Pro",
      members: 12,
      role: "Member",
    };
  }
  return null;
}


export function JoinView({
  labels,
  busy,
  error,
  existingIds,
  onBack,
  onSubmit,
}: {
  labels: TeamSwitcherLabels;
  busy: boolean;
  error: string | null;
  existingIds: ReadonlySet<string>;
  onBack: () => void;
  onSubmit: (invite: string) => void;
}) {
  const [invite, setInvite] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    inputRef.current?.focus();
  }, []);
  const preview = parseInvite(invite);
  const shownError = localError ?? error;
  const sample =
    sampleInvites.find((s) => !existingIds.has(s.workspace.id)) ??
    sampleInvites[0]!;
  return (
    <ViewShell
      title={labels.joinWithInvite}
      labels={labels}
      onBack={onBack}
      onSubmit={(event) => {
        event.preventDefault();
        if (!parseInvite(invite)) {
          setLocalError(labels.inviteInvalid);
          inputRef.current?.focus();
          return;
        }
        onSubmit(invite.trim());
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
            <bdi dir="auto">{busy ? labels.joining : labels.joinWorkspace}</bdi>
          </button>
        </>
      }
    >
      <div className="flex items-center gap-3">
        {preview ? (
          <>
            <WorkspaceTile workspace={preview} size={40} />
            <NamePlan
              workspace={preview}
              labels={labels}
              subline={
                <span className="truncate text-xs leading-4 text-muted">
                  <bdi dir="auto">
                    {fill(labels.invitedAs, {
                      role: preview.role ?? "Member",
                      count: String(preview.members ?? 0),
                    })}
                  </bdi>
                </span>
              }
            />
          </>
        ) : (
          <>
            <span
              aria-hidden="true"
              className="size-10 shrink-0 rounded-[11px] border border-dashed border-border-strong"
            />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-[13px] leading-5 text-muted">
                <bdi dir="auto">{labels.noInviteYet}</bdi>
              </span>
              <span className="truncate text-xs leading-4 text-muted">
                <bdi dir="auto">{labels.pasteInvite}</bdi>
              </span>
            </span>
          </>
        )}
      </div>
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="team-switcher-join-invite"
          className="text-[13px] leading-[18.85px] font-medium text-foreground"
        >
          <bdi dir="auto">{labels.inviteLabel}</bdi>
        </label>
        <input
          ref={inputRef}
          id="team-switcher-join-invite"
          className={fieldClass}
          value={invite}
          placeholder={labels.invitePlaceholder}
          autoComplete="off"
          spellCheck={false}
          disabled={busy}
          aria-invalid={shownError ? true : undefined}
          onChange={(event) => {
            setInvite(event.target.value);
            setLocalError(null);
          }}
        />
        {shownError ? <ErrorLine text={shownError} /> : null}
      </div>
      <div>
        <button
          type="button"
          className={`${ghostButtonClass} -ms-3`}
          disabled={busy}
          onClick={() => {
            setInvite(sample.code);
            setLocalError(null);
          }}
        >
          <bdi dir="auto">{labels.useSampleInvite}</bdi>
        </button>
      </div>
    </ViewShell>
  );
}

