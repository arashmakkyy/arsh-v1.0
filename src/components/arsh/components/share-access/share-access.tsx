"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { InviteField } from "./invite-field";
import type { InviteChip } from "./invite-field";
import { ACCENT_BG, DANGER_TEXT, PortalContext, RoleMenu, primaryClass } from "./parts";
import { ShareSections } from "./sections";
import { DEFAULT_LABELS } from "./types";
import type {
  ShareAccessMember, ShareAccessProps, ShareGeneralAccess, ShareRole,
} from "./types";

export function ShareAccess(props: ShareAccessProps) {
  const {
    title = "Q3 launch plan", directory = [], link, selfId,
    defaultInviteRole = "editor", onInvite, onCopyLink, onDone, className, style,
  } = props;
  const labels = { ...DEFAULT_LABELS, ...props.labels, roles: { ...DEFAULT_LABELS.roles, ...props.labels?.roles } };
  const reduce = useReducedMotion();
  const errorId = useId();
  const [innerMembers, setInnerMembers] = useState<ShareAccessMember[]>([...(props.defaultMembers ?? [])]);
  const members = props.members ?? innerMembers;
  const [innerAccess, setInnerAccess] = useState<ShareGeneralAccess>(props.defaultAccess ?? "restricted");
  const access = props.access ?? innerAccess;
  const [innerLinkRole, setInnerLinkRole] = useState<ShareRole>(props.defaultLinkRole ?? "viewer");
  const linkRole = props.linkRole ?? innerLinkRole;
  const [chips, setChips] = useState<InviteChip[]>([]);
  const [inviteRole, setInviteRole] = useState<ShareRole>(defaultInviteRole);
  const [sending, setSending] = useState(false);
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [removed, setRemoved] = useState<{ member: ShareAccessMember; index: number } | null>(null);
  const [highlightId, setHighlightId] = useState<string | null>(null);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const [announcement, setAnnouncement] = useState("");
  const timers = useRef<number[]>([]);
  const [panelEl, setPanelEl] = useState<HTMLElement | null>(null);

  useEffect(() => () => { timers.current.forEach((t) => window.clearTimeout(t)); }, []);
  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  const excluded = useMemo(
    () => new Set(members.map((m) => m.email.toLowerCase())),
    [members],
  );
  const invalid = chips.filter((c) => !c.valid);
  const canInvite = chips.length > 0 && invalid.length === 0 && !sending;

  function setMembers(next: ShareAccessMember[]) {
    if (!props.members) setInnerMembers(next);
    props.onMembersChange?.(next);
  }

  async function submitInvite() {
    if (!canInvite) return;
    const people = chips.map(({ email, name, src }) => ({ email, name, src }));
    setInviteError(null);
    try {
      const result = onInvite?.(people, inviteRole);
      if (result) {
        setSending(true);
        await result;
      }
    } catch {
      setSending(false);
      setInviteError(labels.inviteFailed);
      setAnnouncement(labels.inviteFailed);
      return;
    }
    setSending(false);
    const added: ShareAccessMember[] = people.map((person) => ({
      ...person, id: person.email.toLowerCase(), role: inviteRole, pending: true,
    }));
    setMembers([...members, ...added]);
    setChips([]);
    setHighlightId(added[0]?.id ?? null);
    later(() => setHighlightId(null), 1400);
    const names = people.map((p) => p.name ?? p.email).join(", ");
    setAnnouncement(`Invited ${names} as ${labels.roles[inviteRole].label.toLowerCase()}`);
  }

  function changeRole(member: ShareAccessMember, role: ShareRole) {
    setMembers(members.map((m) => (m.id === member.id ? { ...m, role } : m)));
    setAnnouncement(`${member.name ?? member.email} is now ${labels.roles[role].label.toLowerCase()}`);
  }

  function removeMember(member: ShareAccessMember) {
    const index = members.findIndex((m) => m.id === member.id);
    setMembers(members.filter((m) => m.id !== member.id));
    setRemoved({ member, index });
    setAnnouncement(`Removed ${member.name ?? member.email}`);
    later(() => setRemoved((r) => (r?.member.id === member.id ? null : r)), 8000);
  }

  function undoRemove() {
    if (!removed) return;
    const next = [...members];
    next.splice(Math.min(removed.index, next.length), 0, removed.member);
    setMembers(next);
    setAnnouncement(`${removed.member.name ?? removed.member.email} has access again`);
    setRemoved(null);
  }

  function changeAccess(next: ShareGeneralAccess) {
    if (!props.access) setInnerAccess(next);
    props.onAccessChange?.(next);
    setAnnouncement(next === "link" ? "Anyone with the link can open" : labels.restrictedDescription);
  }

  function changeLinkRole(role: ShareRole) {
    if (!props.linkRole) setInnerLinkRole(role);
    props.onLinkRoleChange?.(role);
    setAnnouncement(`Anyone with the link ${labels.roles[role].label.toLowerCase()}`);
  }

  async function copyLink() {
    const value = link ?? (typeof window !== "undefined" ? window.location.href : "");
    try {
      await navigator.clipboard.writeText(value);
      setCopyState("copied");
      setAnnouncement(labels.linkCopied);
      onCopyLink?.(value);
    } catch {
      setCopyState("failed");
      setAnnouncement(labels.couldNotCopy);
    }
    later(() => setCopyState("idle"), 1800);
  }

  const heading = labels.heading.replace("{title}", title);

  return (
    <section
      ref={setPanelEl}
      aria-label={heading}
      className={
        "flex w-full max-w-[440px] flex-col gap-5 rounded-[20px] border border-border bg-surface p-5 "
        + "font-sans text-[13px] leading-[18.85px] text-foreground shadow-[var(--shadow-floating)] "
        + "max-[420px]:p-4 " + (className ?? "")
      }
      style={style}
    >
      <PortalContext.Provider value={panelEl}>
      <h2 className="font-display text-sm leading-[15.4px] font-medium">
        <bdi dir="ltr">{heading}</bdi>
      </h2>

      <div className="flex flex-col gap-3">
        <InviteField
          chips={chips}
          directory={directory}
          excludedEmails={excluded}
          labels={labels}
          errorId={errorId}
          onChipsChange={(next) => { setChips(next); setInviteError(null); }}
          onSubmit={submitInvite}
          announce={setAnnouncement}
        />
        <AnimatePresence initial={false}>
          {(invalid.length > 0 || inviteError) && (
            <motion.p
              key="error"
              id={errorId}
              initial={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
              transition={pickTransition(reduce, motionTokens.spring.smooth)}
              className="-mb-1 overflow-hidden text-xs leading-[17.4px]"
              style={{ color: DANGER_TEXT }}
            >
              <bdi dir="ltr">
                {inviteError ?? labels.invalidEmail.replace("{value}", invalid[0]?.email ?? "")}
              </bdi>
            </motion.p>
          )}
          {chips.length > 0 && (
            <motion.div
              key="invite-row"
              initial={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
              transition={pickTransition(reduce, motionTokens.spring.smooth)}
              className="flex items-center justify-between overflow-hidden"
            >
              <span className="-ms-1">
                <RoleMenu
                  value={inviteRole}
                  labels={labels}
                  prefix={labels.inviteAs}
                  align="start"
                  ariaLabel={`${labels.inviteAs}: ${labels.roles[inviteRole].label}`}
                  onChange={setInviteRole}
                />
              </span>
              <button
                type="button"
                disabled={!canInvite}
                onClick={submitInvite}
                className={primaryClass + " min-w-20"}
                style={{
                  backgroundColor: ACCENT_BG, borderColor: ACCENT_BG,
                  color: "var(--control-thumb)", opacity: canInvite ? 1 : 0.52,
                }}
              >
                <bdi dir="ltr">
                  {sending ? labels.sending : chips.length > 1 ? `${labels.invite} ${chips.length}` : labels.invite}
                </bdi>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <ShareSections
        labels={labels} members={members} selfId={selfId} highlightId={highlightId}
        removed={removed} access={access} linkRole={linkRole} copyState={copyState}
        onDone={onDone} changeRole={changeRole} removeMember={removeMember}
        undoRemove={undoRemove} changeAccess={changeAccess}
        changeLinkRole={changeLinkRole} copyLink={copyLink}
      />
      <span aria-live="polite" className="sr-only">{announcement}</span>
      </PortalContext.Provider>
    </section>
  );
}
