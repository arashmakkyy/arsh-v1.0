import type { ShareSheetLabels } from "./types";

export const DEFAULT_LABELS: Required<ShareSheetLabels> = {
  share: "Share",
  copy: "Copy",
  copied: "Copied",
  copyLink: "Copy link",
  linkCopied: "Link copied",
  close: "Close",
  whoCanOpen: "Who can open the link",
  sendTo: "Send to",
  pickPeople: "Pick people below",
  pickSomeone: "Pick someone to send to",
  send: "Send",
  sending: "Sending",
  sendToCount: (n) => `Send to ${n} ${n === 1 ? "person" : "people"}`,
  sentTo: (names) => `Sent to ${names}`,
  andOther: (n) => `and ${n} ${n === 1 ? "other" : "others"}`,
  undo: "Undo",
  done: "Done",
  backToSharing: "Back to sharing. Nothing was sent.",
  couldntSend: "Couldn’t send. Try again.",
  failed: "Failed",
  added: (name) => `${name} added`,
  removed: (name) => `${name} removed`,
  removePerson: (name) => `Remove ${name}`,
  channelDone: (label, doneLabel) => `${label}: ${doneLabel}`,
  channelFailed: (label) => `${label}: Failed`,
};

export const firstName = (name: string) => name.split(" ")[0] ?? name;

export function sentNames(names: string[], labels: Required<ShareSheetLabels>): string {
  if (names.length <= 1) return names[0] ?? "";
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names[0]}, ${names[1]}, ${labels.andOther(names.length - 2)}`;
}
