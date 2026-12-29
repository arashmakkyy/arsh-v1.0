import type { ReactNode } from "react";

/** A recent person who can be picked in the Send to row. */
export interface SharePerson {
  id: string;
  /** Full name; the first word is shown under the avatar and in chips. */
  name: string;
  /** Avatar image URL, rendered at up to 80px. */
  avatar: string;
}

/** One link access level shown in the listbox under the link row. */
export interface ShareSheetAccess {
  value: string;
  label: string;
  description: string;
  icon: ReactNode;
}

/** @deprecated Use {@link ShareSheetAccess}. */
export type ShareAccess = ShareSheetAccess;

/** A channel button (Slack, email, …) with in-place pending/done feedback. */
export interface ShareChannel {
  id: string;
  label: string;
  icon: ReactNode;
  /** Shown in announcements once onChannel resolves; keep it about as long as label. */
  doneLabel: string;
}

/** What onSend receives when the share is sent. */
export interface ShareSubmission {
  people: SharePerson[];
  access: string;
}

/** Additive string overrides for localization; every key has an English default. */
export interface ShareSheetLabels {
  share?: string;
  copy?: string;
  copied?: string;
  copyLink?: string;
  linkCopied?: string;
  close?: string;
  whoCanOpen?: string;
  sendTo?: string;
  pickPeople?: string;
  pickSomeone?: string;
  send?: string;
  sending?: string;
  sendToCount?: (count: number) => string;
  sentTo?: (names: string) => string;
  andOther?: (count: number) => string;
  undo?: string;
  done?: string;
  backToSharing?: string;
  couldntSend?: string;
  failed?: string;
  added?: (name: string) => string;
  removed?: (name: string) => string;
  removePerson?: (name: string) => string;
  channelDone?: (label: string, doneLabel: string) => string;
  channelFailed?: (label: string) => string;
}

export interface ShareSheetProps {
  /** Name of the thing being shared, shown as Share "title". */
  title: string;
  /** The URL shown in the link row and written to the clipboard by Copy. */
  link: string;
  /** Recent people. Picking one flies its avatar up into the Send to row. */
  people: SharePerson[];
  /** Access levels shown in a listbox under the link. */
  access: ShareSheetAccess[];
  /** Channel buttons. */
  channels?: ShareChannel[];
  /** Starting access value. Defaults to the first entry in access. */
  defaultAccess?: string;
  /** Receives { people, access }. A promise holds sending; rejection keeps the panel open with an error. */
  onSend?: (submission: ShareSubmission) => void | Promise<unknown>;
  /** Called with the channel id. A promise holds pending; rejection shows Failed. */
  onChannel?: (channel: string) => void | Promise<unknown>;
  /** Called after the link is copied, with the access level it was copied under. */
  onCopy?: (access: string) => void;
  /** Trigger button text. */
  label?: string;
  /** Which edge of the button stays put while the panel grows. */
  align?: "start" | "end" | "center";
  /** Up to 520px wide the panel opens as a bottom sheet over a dimmed backdrop. */
  sheetOnPhones?: boolean;
  /** Additive localization overrides. */
  labels?: ShareSheetLabels;
  className?: string;
}
