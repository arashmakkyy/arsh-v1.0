"use client";

import { Check, Globe, Link } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { ACCENT_BG, AccessMenu, Avatar, DANGER_TEXT, MorphLabel, RestrictedIcon, RoleMenu, primaryClass } from "./parts";
import type {
  ShareAccessLabels, ShareAccessMember, ShareGeneralAccess, ShareRole,
} from "./types";

export interface SectionsProps {
  labels: ShareAccessLabels;
  members: readonly ShareAccessMember[];
  selfId?: string;
  highlightId: string | null;
  removed: { member: ShareAccessMember; index: number } | null;
  access: ShareGeneralAccess;
  linkRole: ShareRole;
  copyState: "idle" | "copied" | "failed";
  onDone?: () => void;
  changeRole: (member: ShareAccessMember, role: ShareRole) => void;
  removeMember: (member: ShareAccessMember) => void;
  undoRemove: () => void;
  changeAccess: (access: ShareGeneralAccess) => void;
  changeLinkRole: (role: ShareRole) => void;
  copyLink: () => void;
}

export function ShareSections(props: SectionsProps) {
  const {
    labels, members, selfId, highlightId, removed, access, linkRole, copyState,
    onDone, changeRole, removeMember, undoRemove, changeAccess, changeLinkRole, copyLink,
  } = props;
  const reduce = useReducedMotion();
  const verb = linkRole === "editor" ? "edit" : linkRole === "commenter" ? "comment" : "view";
  return (
    <>
      <div className="flex flex-col gap-1.5">
        <h3 className="flex items-center gap-1.5 font-display text-[13px] leading-[14.3px] font-medium text-secondary">
          <bdi dir="ltr">{labels.peopleWithAccess}</bdi>
          <span className="font-sans font-normal text-muted">
            <MorphLabel text={String(members.length)} className="h-[14.3px]" />
          </span>
        </h3>
        <ul className="-mx-2.5 flex flex-col">
          <AnimatePresence initial={false}>
            {members.map((member) => (
              <motion.li
                key={member.id}
                layout={!reduce}
                initial={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
                transition={pickTransition(reduce, motionTokens.spring.smooth)}
                className="overflow-hidden"
              >
                <div
                  className="flex items-center gap-3 rounded-2xl py-2 ps-2.5 pe-1.5 transition-colors duration-1000 hover:bg-surface-muted"
                  style={highlightId === member.id
                    ? { backgroundColor: "color-mix(in oklab, var(--accent) 10%, var(--surface))" }
                    : undefined}
                >
                  <Avatar name={member.name} email={member.email} src={member.src} size={32} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">
                      <bdi dir="ltr">{member.name ?? member.email}</bdi>
                      {member.id === selfId && (
                        <span className="font-normal text-muted"> <bdi dir="ltr">{labels.you}</bdi></span>
                      )}
                    </span>
                    <span className="block truncate text-xs leading-[17.4px] text-muted">
                      <bdi dir="ltr">{member.pending ? labels.invited : member.email}</bdi>
                    </span>
                  </span>
                  {member.role === "owner" ? (
                    <span className="pe-2.5 text-muted"><bdi dir="ltr">{labels.owner}</bdi></span>
                  ) : (
                    <span>
                      <RoleMenu
                        value={member.role}
                        labels={labels}
                        ariaLabel={`Role for ${member.name ?? member.email}: ${labels.roles[member.role].label}`}
                        onChange={(role) => changeRole(member, role)}
                        onRemove={() => removeMember(member)}
                      />
                    </span>
                  )}
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
        <AnimatePresence initial={false}>
          {removed && (
            <motion.div
              key="undo"
              initial={reduce ? { opacity: 0 } : { opacity: 0, height: 0, y: -4 }}
              animate={{ opacity: 1, height: "auto", y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
              transition={pickTransition(reduce, motionTokens.spring.smooth)}
              className="overflow-hidden"
            >
              <div className="flex items-center justify-between gap-3 rounded-2xl bg-surface-muted py-1 ps-3.5 pe-1.5">
                <span className="truncate text-secondary">
                  <bdi dir="ltr">Removed {removed.member.name ?? removed.member.email}</bdi>
                </span>
                <button
                  type="button"
                  onClick={undoRemove}
                  className="flex h-8 shrink-0 items-center rounded-[13px] px-3 font-medium text-secondary outline-none transition-colors hover:bg-border-subtle hover:text-foreground focus-visible:shadow-[var(--focus-ring)]"
                >
                  <bdi dir="ltr">{labels.undo}</bdi>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex flex-col gap-1.5">
        <h3 className="font-display text-[13px] leading-[14.3px] font-medium text-secondary">
          <bdi dir="ltr">{labels.generalAccess}</bdi>
        </h3>
        <div className="flex items-start gap-3 max-[420px]:flex-wrap">
          <span className="flex w-8 shrink-0 items-center justify-center pt-1.5 text-secondary">
            <AnimatePresence initial={false} mode="wait">
              <motion.span
                key={access}
                initial={reduce ? { opacity: 0 } : { opacity: 0, rotate: -24, scale: 0.8 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, rotate: 24, scale: 0.8 }}
                transition={pickTransition(reduce, motionTokens.spring.snappy)}
                className="flex"
              >
                {access === "link"
                  ? <Globe className="size-[18px]" strokeWidth={1.5} aria-hidden />
                  : <RestrictedIcon />}
              </motion.span>
            </AnimatePresence>
          </span>
          <span className="min-w-0 flex-1">
            <AccessMenu value={access} labels={labels} onChange={changeAccess} />
            <span className="block ps-0 text-xs leading-[17.4px] text-muted">
              <MorphLabel
                text={access === "link"
                  ? labels.anyoneDescription.replace("{verb}", verb)
                  : labels.restrictedDescription}
              />
            </span>
          </span>
          <AnimatePresence initial={false}>
            {access === "link" && (
              <motion.span
                key="link-role"
                initial={reduce ? { opacity: 0 } : { opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, x: 12 }}
                transition={pickTransition(reduce, motionTokens.spring.smooth)}
                className="-me-1 mt-[11px] max-[420px]:ms-11 max-[420px]:mt-1 max-[420px]:w-full"
              >
                <RoleMenu
                  value={linkRole}
                  labels={labels}
                  ariaLabel={`Link permission: ${labels.roles[linkRole].label}`}
                  onChange={changeLinkRole}
                />
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={copyLink}
          className="relative flex h-8 w-[135px] shrink-0 items-center justify-center gap-2 overflow-hidden rounded-[13px] border border-border bg-surface px-3 font-medium outline-none transition-colors hover:bg-surface-muted focus-visible:shadow-[var(--focus-ring)]"
        >
          <AnimatePresence initial={false} mode="wait">
            <motion.span
              key={copyState}
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={pickTransition(reduce, motionTokens.spring.snappy)}
              className="flex items-center gap-2 whitespace-nowrap"
              style={copyState === "failed" ? { color: DANGER_TEXT } : undefined}
            >
              {copyState === "copied"
                ? <Check className="size-4" strokeWidth={1.5} aria-hidden />
                : <Link className="size-4" strokeWidth={1.5} aria-hidden />}
              <bdi dir="ltr">
                {copyState === "copied" ? labels.linkCopied
                  : copyState === "failed" ? labels.couldNotCopy : labels.copyLink}
              </bdi>
            </motion.span>
          </AnimatePresence>
        </button>
        {onDone && (
          <button
            type="button"
            onClick={onDone}
            className={primaryClass}
            style={{ backgroundColor: ACCENT_BG, borderColor: ACCENT_BG, color: "var(--control-thumb)" }}
          >
            <bdi dir="ltr">{labels.done}</bdi>
          </button>
        )}
      </div>
    </>
  );
}
