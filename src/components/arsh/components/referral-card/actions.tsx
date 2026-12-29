import * as Tooltip from "@radix-ui/react-tooltip";
import { AlertCircle, Check, Copy, LoaderCircle, Mail, X } from "lucide-react";
import { LinkedinLogo, XLogo } from "../../lib/brand-icons";
import { Swap } from "./parts";
import type { ReferralCardLabels, ShareChannel } from "./types";
import type { useReferral } from "./use-referral";

export const ACCENT_BG =
  "border-accent bg-accent hover:border-accent-strong hover:bg-accent-strong dark:border-[oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)] dark:bg-[oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)] dark:hover:border-[oklch(from_var(--accent-strong)_calc(max(l,min(l+0.08,0.55)))_c_h)] dark:hover:bg-[oklch(from_var(--accent-strong)_calc(max(l,min(l+0.08,0.55)))_c_h)]";

interface ActionsProps {
  labels: ReferralCardLabels;
  linkBase: string;
  linkCode: string;
  copyState: "idle" | "copied" | "failed";
  shared: ShareChannel | null;
  state: ReturnType<typeof useReferral>;
  onCopyClick: () => void;
  onShareClick: (channel: ShareChannel) => void;
}

export function ReferralActions({ labels, linkBase, linkCode, copyState, shared, state, onCopyClick, onShareClick }: ActionsProps) {
  const shareButtons: { channel: ShareChannel; label: string; icon: React.ReactNode }[] = [
    { channel: "x", label: labels.postOnX, icon: <XLogo size={16} /> },
    {
      channel: "linkedin",
      label: labels.shareOnLinkedIn,
      // Vendored artwork is the 512x128 wordmark; crop its blue "in" glyph
      // (x 384-512) in a physical-left anchored frame so RTL never mirrors it.
      icon: (
        <span dir="ltr" aria-hidden className="block size-4 shrink-0 overflow-hidden">
          <LinkedinLogo size={16} className="block h-4 w-16 max-w-none -translate-x-12" />
        </span>
      ),
    },
    { channel: "email", label: labels.shareByEmail, icon: <Mail size={16} aria-hidden /> },
  ];
  const commitDraft = () => {
    if (state.draft.trim() && state.addChips([state.draft])) state.setDraft("");
  };
  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (state.draft.trim()) commitDraft();
      else void state.send();
    } else if (e.key === "," || e.key === " ") {
      if (state.draft.trim()) { e.preventDefault(); commitDraft(); }
    } else if (e.key === "Tab" && state.draft.trim()) {
      commitDraft();
    } else if (e.key === "Backspace" && !state.draft && state.chips.length) {
      state.setChips(state.chips.slice(0, -1));
    }
  };
  const onPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const text = e.clipboardData.getData("text");
    if (/[\s,]/.test(text.trim())) {
      e.preventDefault();
      if (state.addChips(text.split(/[\s,]+/))) state.setDraft("");
    }
  };
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <div className="flex h-[38px] min-w-0 flex-1 items-center gap-2 rounded-[14px] border border-border bg-surface-muted ps-4 pe-[3px]">
          <span dir="ltr" className="min-w-0 flex-1 truncate text-[13px] leading-5">
            <span className="text-muted">{linkBase}</span>
            <span className="text-foreground">{linkCode}</span>
          </span>
          <button type="button" onClick={onCopyClick}
            className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-[13px] border border-transparent px-3 text-[13px] font-medium leading-[18.85px] text-secondary transition-colors hover:bg-[color-mix(in_oklab,var(--foreground)_6%,transparent)] focus-visible:outline-2 focus-visible:outline-accent">
            <Swap k={copyState}>
              {copyState === "copied" ? <Check size={16} aria-hidden /> : copyState === "failed" ? <AlertCircle size={16} aria-hidden /> : <Copy size={16} aria-hidden />}
            </Swap>
            <span className="grid text-start">
              {[labels.copy, labels.copied, labels.copyFailed].map((w) => (
                <span key={w} aria-hidden className="invisible col-start-1 row-start-1">{w}</span>
              ))}
              <span className="col-start-1 row-start-1">
                <Swap k={copyState}>{copyState === "copied" ? labels.copied : copyState === "failed" ? labels.copyFailed : labels.copy}</Swap>
              </span>
            </span>
          </button>
        </div>
        <Tooltip.Provider delayDuration={300}>
          <div className="flex gap-2 @max-[470px]:w-full">
            {shareButtons.map(({ channel, label, icon }) => (
              <Tooltip.Root key={channel}>
                <Tooltip.Trigger asChild>
                  <button type="button" aria-label={label} onClick={() => onShareClick(channel)}
                    className="grid size-[38px] cursor-pointer place-items-center rounded-[14px] border border-border bg-surface text-foreground transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-accent @max-[470px]:h-[38px] @max-[470px]:flex-1">
                    <Swap k={shared === channel ? "done" : channel}>
                      {shared === channel ? <Check size={16} aria-hidden /> : icon}
                    </Swap>
                  </button>
                </Tooltip.Trigger>
                <Tooltip.Portal>
                  <Tooltip.Content sideOffset={6}
                    className="z-50 rounded-lg bg-foreground px-2 py-1 text-xs font-medium text-background shadow-md">
                    {label}
                  </Tooltip.Content>
                </Tooltip.Portal>
              </Tooltip.Root>
            ))}
          </div>
        </Tooltip.Provider>
      </div>

      <div className="flex gap-2">
        <div className={`flex h-[38px] min-w-0 flex-1 items-center rounded-[14px] border bg-surface px-1 transition-shadow focus-within:ring-2 focus-within:ring-accent ${state.hint.error ? "border-danger" : "border-border"}`}>
          <div className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {state.chips.map((email) => (
              <span key={email} dir="ltr"
                className="inline-flex h-7 shrink-0 items-center gap-1 rounded-full bg-surface-muted ps-2.5 pe-1 text-xs font-medium text-foreground">
                {email}
                <button type="button" aria-label={labels.removeChip(email)}
                  onClick={() => state.setChips(state.chips.filter((c) => c !== email))}
                  className="grid size-5 cursor-pointer place-items-center rounded-full text-muted hover:text-foreground">
                  <X size={12} aria-hidden />
                </button>
              </span>
            ))}
            <input
              type="email" inputMode="email" autoComplete="off" spellCheck={false}
              aria-label={labels.invitePlaceholder} aria-invalid={state.hint.error || undefined}
              aria-describedby="referral-hint" placeholder={state.chips.length ? "" : labels.invitePlaceholder}
              value={state.draft} readOnly={state.sending}
              onChange={(e) => state.setDraft(e.target.value)}
              onKeyDown={onKeyDown} onPaste={onPaste} onBlur={commitDraft}
              className="h-9 min-w-24 flex-1 bg-transparent px-2 text-[13px] leading-[18.85px] text-foreground outline-none placeholder:text-muted"
            />
          </div>
        </div>
        <button type="button" onClick={() => void state.send()} disabled={state.sending}
          className={`inline-flex h-[38px] w-[84px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[14px] border px-4 text-[13px] font-medium leading-[18.85px] text-control-thumb transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-wait ${ACCENT_BG}`}>
          <Swap k={state.sending ? "sending" : "send"}>
            {state.sending && <LoaderCircle size={14} className="animate-spin" aria-hidden />}
            {state.sending ? labels.sending : labels.send}
          </Swap>
        </button>
      </div>
      <p id="referral-hint" role="status" className={`-mt-1 ps-1 text-xs leading-5 ${state.hint.error ? "text-danger" : "text-muted"}`}>
        <Swap k={state.hint.text}>
          {state.hint.error && <AlertCircle size={12} aria-hidden />}
          <bdi dir="ltr">{state.hint.text}</bdi>
        </Swap>
      </p>
    </div>
  );
}
