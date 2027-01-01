import { useLayoutEffect, useRef, useState } from "react";
import { TEAMS } from "./data";
import { ChevronDownGlyph, UserPlusGlyph } from "./glyphs";
import type { Team } from "./types";
import { TeamIcon } from "./ui";
import type { PeopleProps } from "./people";

export function InviteButton(p: PeopleProps) {
  const L = p.labels;
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [team, setTeam] = useState<Team>("Engineering");
  const [teamOpen, setTeamOpen] = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [pos, setPos] = useState<{ start: number; top?: number; bottom?: number }>({ start: 54 });
  useLayoutEffect(() => {
    if (!open || !buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const rtl = document.documentElement.dir === "rtl";
    const anchor = rtl ? window.innerWidth - rect.right : rect.left;
    const start = Math.max(8, window.innerWidth >= 900 ? anchor - 223 : anchor);
    setPos({ start, top: rect.bottom + 8 });
  }, [open ]);

  return (
    <div className="relative">
      <button ref={buttonRef} type="button" aria-haspopup="dialog" aria-expanded={open}
        onClick={() => { setOpen(!open); requestAnimationFrame(() => emailRef.current?.focus()); }}
        className="flex h-8 items-center gap-2.5 rounded-[12px] bg-foreground px-3 text-[13px] leading-[18.2px] text-background transition-transform active:scale-[0.97]">
        <UserPlusGlyph size={16} />{L.invite}
      </button>
      {open ? (
        <div role="dialog" aria-label={L.inviteTitle(p.workspaceName)}
          style={{ insetInlineStart: pos.start, top: pos.top, bottom: pos.bottom }}
          className="fixed z-50 w-[304px] max-w-[calc(100vw-32px)] rounded-[16px] border border-border bg-surface-raised p-4 shadow-floating">
          <p className="text-[13px] font-medium leading-[18.2px] text-foreground">
            <bdi dir="auto">{L.inviteTitle(p.workspaceName)}</bdi>
          </p>
          <label className="mt-2.5 block text-[12px] font-medium leading-[16.8px] text-foreground" htmlFor="td-invite-email">
            {L.workEmail}
          </label>
          <input id="td-invite-email" ref={emailRef} type="email" value={email}
            onChange={(e) => setEmail(e.target.value)} placeholder="name@saltmarsh.co"
            className="mt-1.5 h-9 w-full rounded-[10px] border border-border-strong bg-surface px-3 text-[13px] leading-[18.2px] text-foreground outline-none placeholder:text-muted focus:border-foreground" />
          <span className="mt-2.5 block text-[12px] font-medium leading-[16.8px] text-foreground">{L.team}</span>
          <div className="relative mt-1.5">
            <button type="button" aria-haspopup="listbox" aria-expanded={teamOpen} onClick={() => setTeamOpen(!teamOpen)}
              className="flex h-9 w-full items-center gap-2 rounded-[10px] border border-border bg-surface px-3 text-start text-[13px] leading-[18.2px] text-foreground">
              <TeamIcon team={team} size={16} />
              <span><bdi dir="auto">{team}</bdi></span>
              <ChevronDownGlyph size={14} className="text-muted" />
            </button>
            {teamOpen ? (
              <div role="listbox" aria-label={L.team}
                className="absolute start-0 top-[calc(100%+6px)] z-50 w-full rounded-[14px] border border-border bg-surface-raised p-1.5 shadow-floating">
                {TEAMS.map((option) => (
                  <button key={option} type="button" role="option" aria-selected={option === team}
                    onClick={() => { setTeam(option); setTeamOpen(false); }}
                    className="flex h-9 w-full items-center gap-2.5 rounded-[8px] px-2.5 text-start text-[13px] leading-[18.2px] text-foreground hover:bg-[color-mix(in_oklab,var(--foreground)_5%,transparent)]">
                    <TeamIcon team={option} size={16} /><bdi dir="auto">{option}</bdi>
                  </button>
                ))}
              </div>
            ) : null}
          </div>
          <div className="mt-3 flex items-center justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)}
              className="h-8 rounded-[12px] px-3 text-[13px] leading-[18.2px] text-foreground hover:bg-[color-mix(in_oklab,var(--foreground)_5%,transparent)]">
              {L.cancel}
            </button>
            <button type="button"
              onClick={() => { if (!email.includes("@")) { emailRef.current?.focus(); return; } p.onInvite({ email, team }); setEmail(""); setOpen(false); }}
              className="h-8 rounded-[12px] bg-foreground px-3 text-[13px] leading-[18.2px] text-background transition-transform active:scale-[0.97]">
              {L.sendInvite}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

